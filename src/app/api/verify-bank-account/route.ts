import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json({ ok: true, message: "Bank account verification endpoint ready." });
}
