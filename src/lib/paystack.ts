'use server';

export interface PaystackBank {
  name: string;
  code: string;
}

/** Fetch Nigerian commercial banks from Paystack for subaccount setup */
export async function getNigerianBanks(): Promise<PaystackBank[]> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return [];

  try {
    const res = await fetch('https://api.paystack.co/bank?country=nigeria&perPage=100', {
      headers: {
        Authorization: `Bearer ${secret}`,
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) return [];
    const data = await res.json();
    if (!data.status || !Array.isArray(data.data)) return [];

    const seen = new Set<string>();
    const banks: PaystackBank[] = [];
    for (const item of data.data as Array<{ name?: string; code?: string }>) {
      if (!item.name || !item.code || seen.has(item.code)) continue;
      seen.add(item.code);
      banks.push({ name: item.name, code: item.code });
    }
    return banks.sort((a, b) => a.name.localeCompare(b.name));
  } catch {
    return [];
  }
}

/** Create a Paystack subaccount for an operator */
export async function createPaystackSubaccount(params: {
  businessName: string;
  settlementBankCode: string;
  accountNumber: string;
  percentageCharge?: number;
}): Promise<{ subaccountCode?: string; error?: string }> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return { error: 'PAYSTACK_SECRET_KEY is not configured' };

  try {
    const res = await fetch('https://api.paystack.co/subaccount', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        business_name: params.businessName,
        settlement_bank: params.settlementBankCode,
        account_number: params.accountNumber,
        percentage_charge: params.percentageCharge ?? 1,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.status || !data.data?.subaccount_code) {
      return { error: data.message || 'Paystack could not create the subaccount' };
    }

    return { subaccountCode: data.data.subaccount_code as string };
  } catch {
    return { error: 'Could not reach Paystack API' };
  }
}
