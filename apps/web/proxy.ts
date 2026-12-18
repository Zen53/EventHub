import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const apiUrl = process.env.API_URL ?? "http://localhost:3001";
  const { pathname, search } = request.nextUrl;
  return NextResponse.rewrite(new URL(`${pathname}${search}`, apiUrl));
}

export const config = {
  matcher: ["/auth/:path*", "/me", "/me/:path*", "/events", "/events/:path*"],
};
