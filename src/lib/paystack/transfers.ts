const PAYSTACK_API = "https://api.paystack.co";

type PaystackEnvelope<T> = {
  status: boolean;
  message?: string;
  data?: T;
};

export type PaystackBank = {
  id: number;
  name: string;
  code: string;
  slug?: string;
  active?: boolean;
  country?: string;
  currency?: string;
};

export type ResolvedBankAccount = {
  account_number: string;
  account_name: string;
  bank_id?: number;
};

async function paystackRequest<T>(path: string): Promise<T> {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) throw new Error("PAYSTACK_NOT_CONFIGURED");

  const response = await fetch(`${PAYSTACK_API}${path}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${secret}`,
      Accept: "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });

  const payload = (await response.json().catch(() => null)) as PaystackEnvelope<T> | null;
  if (!response.ok || payload?.status !== true || payload.data === undefined) {
    throw new Error("PAYSTACK_REQUEST_FAILED");
  }

  return payload.data;
}

export async function listNigerianBanks(): Promise<PaystackBank[]> {
  const banks = await paystackRequest<PaystackBank[]>("/bank?currency=NGN");
  return banks
    .filter((bank) => bank.active !== false && /^\d{3}$/.test(String(bank.code)))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function resolveNigerianBankAccount(
  accountNumber: string,
  bankCode: string,
): Promise<ResolvedBankAccount> {
  const params = new URLSearchParams({
    account_number: accountNumber,
    bank_code: bankCode,
  });

  return paystackRequest<ResolvedBankAccount>(`/bank/resolve?${params.toString()}`);
}
