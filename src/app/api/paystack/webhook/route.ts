import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { finalizePaidBooking } from '@/lib/payment-finalize';

export async function POST(req: NextRequest) {
  const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
  if (!paystackSecret) {
    return NextResponse.json({ error: 'Not configured' }, { status: 500 });
  }

  // Verify webhook signature
  const signature = req.headers.get('x-paystack-signature');
  const body = await req.text();

  const hash = crypto
    .createHmac('sha512', paystackSecret)
    .update(body)
    .digest('hex');

  if (hash !== signature) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const event = JSON.parse(body);

  // Only handle successful charges
  if (event.event !== 'charge.success') {
    return NextResponse.json({ received: true });
  }

  const reference = event.data?.reference as string | undefined;
  if (!reference) {
    return NextResponse.json({ error: 'No reference' }, { status: 400 });
  }

  const result = await finalizePaidBooking(reference);
  if (result.error) {
    const status = result.error.includes('not found') ? 404 : 500;
    return NextResponse.json({ error: result.error }, { status });
  }

  if (result.alreadyProcessed) {
    return NextResponse.json({ received: true, already_processed: true });
  }

  return NextResponse.json({ received: true, processed: true });
}
