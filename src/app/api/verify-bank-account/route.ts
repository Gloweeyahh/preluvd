import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Bank verification is unavailable until a supported provider-backed verification flow is configured." },
    { status: 503 },
  );
}
