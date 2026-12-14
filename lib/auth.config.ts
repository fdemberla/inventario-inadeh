// lib/auth.config.ts
// Edge-compatible configuration for NextAuth middleware
// NOTE: This file should NOT import any Node.js-only modules (like mssql)
import type { NextAuthConfig } from "next-auth";
import type { Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import { stripBasePath, withBasePath } from "@/lib/utils";

// Pages only administrators may open (USER_ROLES.ADMIN = 1).
// Kept literal here because this file runs on the Edge runtime.
const ADMIN_ROLE = 1;
const ADMIN_PAGE_PREFIXES = [
  "/dashboard/users",
  "/dashboard/warehouse",
  "/dashboard/categories",
  "/dashboard/units",
  "/dashboard/suppliers",
  // Products can be created and edited by any active user (warehouse staff
  // register new items and barcodes); only deleting them is admin-only.
];

/** Exposed for tests only. */
export const ADMIN_PAGE_PREFIXES_FOR_TEST: readonly string[] = ADMIN_PAGE_PREFIXES;

// Extended session user type
interface ExtendedUser {
  id: number;
  username: string;
  role: number;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export const authConfig: NextAuthConfig = {
  providers: [], // Providers configured in auth.ts to avoid Edge issues
  callbacks: {
    async jwt({ token, user }) {
      // Initial sign in - add user data to token
      if (user) {
        token.id = user.id as number;
        token.username = user.username as string;
        token.role = user.role as number;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      // Add token data to session
      const extendedToken = token as JWT & ExtendedUser;
      (session as Session & { user: ExtendedUser }).user = {
        id: extendedToken.id,
        username: extendedToken.username,
        role: extendedToken.role,
        firstName: extendedToken.firstName,
        lastName: extendedToken.lastName,
        email: extendedToken.email,
      };
      return session;
    },
    async authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const pathname = stripBasePath(nextUrl.pathname);
      const isOnDashboard = pathname.startsWith("/dashboard");
      // Legacy route: the app now has a single role-filtered /dashboard
      const isOnUserDashboard = pathname.startsWith("/user-dashboard");
      const isOnLogin = pathname.startsWith("/login");
      const isOnApi = pathname.startsWith("/api");

      const isStaticAsset =
        pathname.startsWith("/_next/") ||
        pathname === "/favicon.ico" ||
        pathname === "/manifest.json" ||
        pathname === "/service-worker.js" ||
        pathname === "/sw.js" ||
        pathname.startsWith("/icons/") ||
        pathname.startsWith("/screenshots/") ||
        pathname.startsWith("/uploads/") ||
        pathname.startsWith("/workbox-");

      if (isStaticAsset) return true;

      // Allow public API routes
      if (isOnApi) {
        const publicApiRoutes = ["/api/auth"];
        const isPublicApi = publicApiRoutes.some((route) =>
          pathname.startsWith(route),
        );
        if (isPublicApi) return true;
        return isLoggedIn;
      }

      // Redirect logged-in users away from login page
      if (isOnLogin && isLoggedIn) {
        return Response.redirect(new URL(withBasePath("/dashboard"), nextUrl));
      }

      // Protect dashboard routes
      if (isOnUserDashboard) {
        return Response.redirect(
          new URL(withBasePath(isLoggedIn ? "/dashboard" : "/login"), nextUrl),
        );
      }

      if (isOnDashboard) {
        if (!isLoggedIn) {
          return Response.redirect(new URL(withBasePath("/login"), nextUrl));
        }
        // Admin-only sections (the APIs behind them also enforce this)
        const role = (auth?.user as { role?: number } | undefined)?.role;
        const isAdminPage = ADMIN_PAGE_PREFIXES.some(
          (p) => pathname === p || pathname.startsWith(p + "/"),
        );
        if (isAdminPage && role !== ADMIN_ROLE) {
          return Response.redirect(new URL(withBasePath("/dashboard"), nextUrl));
        }
        return true;
      }

      return true;
    },
  },
  pages: {
    signIn: withBasePath("/login"),
    error: withBasePath("/login"),
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },
  trustHost: true,
};
