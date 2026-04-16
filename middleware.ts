import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

function normalizeRoleName(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function buildForbiddenUrl(
  request: NextRequest,
  required: "admin" | "teacher",
) {
  const url = new URL("/forbidden", request.url);
  url.searchParams.set("required", required);
  return url;
}

function isProtectedPage(pathname: string) {
  return pathname.startsWith("/admin") || pathname.startsWith("/teacher");
}

function isProtectedApi(pathname: string) {
  return (
    pathname.startsWith("/api/admin") || pathname.startsWith("/api/teacher")
  );
}

function requiredRoleForPath(pathname: string) {
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    return "admin" as const;
  }

  if (pathname.startsWith("/teacher") || pathname.startsWith("/api/teacher")) {
    return "teacher" as const;
  }

  return null;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!isProtectedPage(pathname) && !isProtectedApi(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.AUTH_SECRET,
  });

  const requiredRole = requiredRoleForPath(pathname);
  const currentRole = normalizeRoleName(
    typeof token?.role === "string" ? token.role : null,
  );

  if (!token?.email) {
    if (isProtectedApi(pathname)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!requiredRole || currentRole === requiredRole) {
    return NextResponse.next();
  }

  if (isProtectedApi(pathname)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.redirect(buildForbiddenUrl(request, requiredRole));
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/teacher/:path*",
    "/api/admin/:path*",
    "/api/teacher/:path*",
  ],
};
