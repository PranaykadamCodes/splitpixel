import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SESSION_COOKIE = "splitpixel_session";
const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET || "splitpixel-dev-secret-change-me"
);

const PROTECTED_PREFIXES = ["/dashboard", "/groups", "/expenses", "/profile", "/settings", "/search"];
const AUTH_PAGES = ["/login", "/register"];

async function hasValidSession(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  try {
    await jwtVerify(token, SECRET);
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
  const isAuthPage = AUTH_PAGES.some((p) => pathname.startsWith(p));

  const authed = await hasValidSession(request);

  if (isProtected && !authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (isAuthPage && authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/groups/:path*", "/expenses/:path*", "/profile/:path*", "/settings/:path*", "/search/:path*", "/login", "/register"],
};
