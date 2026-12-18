import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Admin notifications are not configured yet." },
    { status: 503 },
  );
}
