import "next-auth";

declare module "next-auth" {
  interface User {
    organizationId?: string;
    role?: string;
  }
  interface Session {
    user: {
      id: string;
      organizationId: string;
      role: string;
      name?: string | null;
      email?: string | null;
    };
  }
}
