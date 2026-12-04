import crypto from 'crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { sendAdminPaymentEmail, sendPaymentSuccessEmail } from '@/lib/email';

/**
 * Atomically finalizes a confirmed Paystack payment across both webhook and
 * verify callbacks: claims payment status, ensures boarding code and e-ticket,
 * transitions booking to TICKET_ISSUED, credits operator wallet once, and sends
 * confirmation emails once.
 */
export async function finalizePaidBooking(reference: string): Promise<{
  success?: boolean;
  bookingId?: string;
  alreadyProcessed?: boolean;
  error?: string;
}> {
  const admin = createAdminClient();
  const cleanRef = reference.trim();

  // Atomically claim the payment so concurrent webhook + verify calls cannot double-process
  const { data: claimedPayment } = await admin
    .from('payments')
    .update({ status: 'success' })
    .eq('paystack_reference', cleanRef)
    .neq('status', 'success')
    .select('id, booking_id, fare_amount')
    .maybeSingle();

  if (!claimedPayment) {
    const { data: existing } = await admin
      .from('payments')
      .select('booking_id, status')
      .eq('paystack_reference', cleanRef)
      .maybeSingle();

    if (!existing) {
      return { error: 'Payment record not found for this reference' };
    }

    if (existing.status === 'success') {
      return {
        success: true,
        alreadyProcessed: true,
        bookingId: existing.booking_id,
      };
    }

    return { error: 'Could not finalize payment' };
  }

  const bookingId = claimedPayment.booking_id;

  const { data: existingBooking } = await admin
    .from('bookings')
    .select(`
      id, seats_requested, boarding_code,
      traveler:users!bookings_traveler_id_fkey(email, name),
      route:routes(
        id, operator_id, fare,
        general_route:general_routes!routes_general_route_id_fkey(origin_city, destination_city)
      )
    `)
    .eq('id', bookingId)
    .maybeSingle();

  // Generate unique 6-char boarding code if missing
  let boardingCode = existingBooking?.boarding_code || '';
  if (!boardingCode) {
    const { data: codeRes } = await admin.rpc('generate_boarding_code');
    boardingCode =
      (typeof codeRes === 'string' && codeRes) ||
      crypto.randomBytes(3).toString('hex').slice(0, 6);
  }

  // Ensure ticket exists
  let ticketCode = '';
  const { data: existingTicket } = await admin
    .from('tickets')
    .select('id, ticket_code')
    .eq('booking_id', bookingId)
    .maybeSingle();

  if (existingTicket) {
    ticketCode = existingTicket.ticket_code;
  } else {
    ticketCode = `AL-${bookingId.slice(0, 5).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
    await admin.from('tickets').insert({
      booking_id: bookingId,
      ticket_code: ticketCode,
    });
  }

  // Update booking status to TICKET_ISSUED with boarding code and payment timestamp
  await admin
    .from('bookings')
    .update({
      status: 'TICKET_ISSUED',
      paid_at: new Date().toISOString(),
      boarding_code: boardingCode,
    })
    .eq('id', bookingId);

  // Credit operator wallet pending_balance once
  try {
    const route = existingBooking?.route as unknown as {
      operator_id?: string;
      fare?: number | string;
    } | null;

    if (route?.operator_id && existingBooking) {
      const operatorEarnings = Number(route.fare || 0) * existingBooking.seats_requested;
      const { data: wallet } = await admin
        .from('wallets')
        .select('pending_balance')
        .eq('operator_id', route.operator_id)
        .maybeSingle();

      if (wallet) {
        await admin
          .from('wallets')
          .update({ pending_balance: Number(wallet.pending_balance) + operatorEarnings })
          .eq('operator_id', route.operator_id);
      }
    }
  } catch {
    console.error('[payment-finalize] Wallet credit failed for booking', bookingId);
  }

  // Send confirmation emails once (non-fatal)
  try {
    const traveler = existingBooking?.traveler as unknown as {
      email?: string | null;
      name?: string | null;
    } | null;
    const route = existingBooking?.route as unknown as {
      fare?: number | string;
      general_route?: { origin_city?: string; destination_city?: string } | null;
    } | null;

    if (existingBooking && route) {
      const routeLabel = route.general_route
        ? `${route.general_route.origin_city} to ${route.general_route.destination_city}`
        : 'Booked route';
      const fareTotal = Number(route.fare || 0) * existingBooking.seats_requested;

      if (traveler?.email) {
        await sendPaymentSuccessEmail(traveler.email, {
          route: routeLabel,
          seats: existingBooking.seats_requested,
          fare: fareTotal,
          boardingCode,
          bookingId,
          ticketCode,
        });
      }

      await sendAdminPaymentEmail({
        status: 'paid',
        travelerName: traveler?.name || 'Unknown',
        route: routeLabel,
        amount: fareTotal,
        bookingId,
        reference: cleanRef,
      });
    }
  } catch (emailErr) {
    console.error('[payment-finalize] Email send failed (non-fatal):', emailErr);
  }

  return { success: true, bookingId };
}
