import type { NextAuthConfig } from "next-auth";

// This config must stay free of any Node.js-only imports (db, bcrypt, etc.)
// because it's also loaded by middleware.ts, which runs in the Edge Runtime.
export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) {
        token.organizationId = (user as any).organizationId;
        token.role = (user as any).role;
        token.id = (user as any).id;
      }
      return token;
    },
    session: async ({ session, token }) => {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).organizationId = token.organizationId;
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
