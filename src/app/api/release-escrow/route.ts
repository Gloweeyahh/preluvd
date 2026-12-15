import { NextResponse } from "next/server";

// Never initiate a transfer from client-supplied seller, recipient or amount data.
// Payouts remain disabled until an idempotent, reconciled transfer workflow exists.
export async function POST() {
  return NextResponse.json(
    { error: "Seller payouts are temporarily unavailable while escrow release is being secured." },
    { status: 503 },
  );
}
