import type { Provider } from "./../types"
import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      name: string;
      id: string | null;
      provider: Provider;
      icon?: string | null;
      email?: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    provider: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string | null;
    icon?: string | null;
    email: string | null | undefined;
    provider: Provider | null | undefined;
  }
}
