import { getAuthenticatedContext } from "@/lib/authz";
import { resolveNigerianBankAccount } from "@/lib/paystack/transfers";
import { NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

const schema = z.object({
  accountNumber: z.string().trim().regex(/^\d{10}$/, "Enter a valid 10-digit Nigerian account number."),
  bankCode: z.string().trim().regex(/^\d{3}$/, "Select a valid Nigerian bank."),
});

export async function POST(request: Request) {
  const { user, supabase } = await getAuthenticatedContext();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_seller")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    return NextResponse.json({ error: "Unable to verify seller access." }, { status: 500 });
  }
  if (profile?.is_seller !== true) {
    return NextResponse.json({ error: "A seller account is required." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid bank details." }, { status: 400 });
  }

  try {
    const resolved = await resolveNigerianBankAccount(
      parsed.data.accountNumber,
      parsed.data.bankCode,
    );

    if (
      resolved.account_number !== parsed.data.accountNumber ||
      typeof resolved.account_name !== "string" ||
      !resolved.account_name.trim()
    ) {
      return NextResponse.json({ error: "The bank returned incomplete account details. Please try again." }, { status: 502 });
    }

    // The account number is deliberately not persisted here. The seller must
    // confirm the resolved account name before recipient creation and storage.
    return NextResponse.json(
      {
        verified: true,
        accountName: resolved.account_name.trim(),
        accountNumberLast4: resolved.account_number.slice(-4),
        bankCode: parsed.data.bankCode,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const notConfigured = error instanceof Error && error.message === "PAYSTACK_NOT_CONFIGURED";
    return NextResponse.json(
      { error: notConfigured ? "Payout services are not configured yet." : "We could not verify those bank details. Check the bank and account number." },
      { status: notConfigured ? 503 : 422, headers: { "Cache-Control": "no-store" } },
    );
  }
}
