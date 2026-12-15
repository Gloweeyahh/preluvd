import { NextResponse } from "next/server";

// Checkout is intentionally unavailable until the server-side initialization,
// provider verification and atomic order-creation workflow are implemented.
export async function POST() {
  return NextResponse.json(
    { error: "Checkout is temporarily unavailable while payment processing is being secured." },
    { status: 503 },
  );
}
