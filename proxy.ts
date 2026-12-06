import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const publicRoutes = ["/login", "/signup", "/auth/callback"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicRoute = publicRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  // Refresh the session once per request; refreshing twice can invalidate token rotation.
  const { response, hasSession } = await updateSession(request);

  let redirectTo: URL | null = null;
  if (!hasSession && !isPublicRoute) {
    redirectTo = request.nextUrl.clone();
    redirectTo.pathname = "/login";
    redirectTo.search = "";
    redirectTo.searchParams.set("next", pathname);
  } else if (hasSession && (pathname === "/login" || pathname === "/signup")) {
    redirectTo = request.nextUrl.clone();
    redirectTo.pathname = "/onboarding";
    redirectTo.search = "";
  }

  if (!redirectTo) return response;

  const redirectResponse = NextResponse.redirect(redirectTo);
  response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
