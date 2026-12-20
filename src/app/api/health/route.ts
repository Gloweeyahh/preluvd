import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET() {
try {
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
return NextResponse.json(
{ status: "error", message: "Health check unavailable" },
{ status: 503 }
);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const { error } = await supabase
.from("listings")
.select("id")
.limit(1);

if (error) {
return NextResponse.json(
{ status: "error", message: "Database connection failed" },
{ status: 503 }
);
}

return NextResponse.json(
{ status: "ok", database: "connected" },
{ status: 200 }
);
} catch {
return NextResponse.json(
{ status: "error", message: "Health check failed" },
{ status: 503 }
);
}
}