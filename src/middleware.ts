import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Uses the edge-safe config only — no db/bcrypt imports here, since
// middleware runs in the Edge Runtime.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/pipeline/:path*",
    "/contatos/:path*",
    "/rotina/:path*",
    "/scripts/:path*",
    "/metas/:path*",
    "/lead/:path*",
    "/onboarding/:path*",
    "/configuracoes/:path*",
  ],
};
