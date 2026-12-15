import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Payout account setup is unavailable until secure provider tokenisation is implemented." },
    { status: 503 },
  );
}
