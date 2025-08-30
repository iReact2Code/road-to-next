import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const userRole = request.cookies.get("userRole")?.value as
    | "student"
    | "teacher"
    | "admin"
    | null;

  // 2. 定义角色路由规则：/student/* 仅学生访问，/teacher/* 仅教师访问
  const { pathname } = request.nextUrl;

  // Allow unauthenticated access to /login and public pages
  if (pathname === "/login") {
    return NextResponse.next();
  }

  // Student and teacher route patterns
  const studentRoute = /^\/student(\/|$)/;
  const teacherRoute = /^\/teacher(\/|$)/;

  // 3. 未登录用户跳转登录页
  // Require login for protected routes
  if (
    (studentRoute.test(pathname) || teacherRoute.test(pathname)) &&
    !userRole
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // 4. 角色不匹配时跳转无权限页
  if (studentRoute.test(request.nextUrl.pathname) && userRole !== "student") {
    return NextResponse.redirect(new URL("/403", request.url));
  }
  if (teacherRoute.test(request.nextUrl.pathname) && userRole !== "teacher") {
    return NextResponse.redirect(new URL("/403", request.url));
  }

  return NextResponse.next();
}

// 匹配需要拦截的路由
export const config = {
  matcher: ["/student/:path*", "/teacher/:path*"],
};
