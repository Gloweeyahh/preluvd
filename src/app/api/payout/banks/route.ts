import { getAuthenticatedContext } from "@/lib/authz";
import { listNigerianBanks } from "@/lib/paystack/transfers";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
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

  try {
    const banks = await listNigerianBanks();
    return NextResponse.json(
      { banks: banks.map(({ code, name }) => ({ code, name })) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    const notConfigured = error instanceof Error && error.message === "PAYSTACK_NOT_CONFIGURED";
    return NextResponse.json(
      { error: notConfigured ? "Payout services are not configured yet." : "Unable to retrieve banks right now." },
      { status: notConfigured ? 503 : 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
