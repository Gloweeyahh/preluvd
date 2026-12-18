import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isPublic = ["/", "/auth", "/terms", "/privacy", "/refund-policy"].includes(
    request.nextUrl.pathname,
  );

  // API routes return their own JSON authentication errors; do not redirect
  // fetch clients to the HTML sign-in page.
  const isApiRoute = request.nextUrl.pathname.startsWith("/api/");

  if (!user && !isPublic && !isApiRoute) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  if (user && request.nextUrl.pathname === "/auth") {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};
