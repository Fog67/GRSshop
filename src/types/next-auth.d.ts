import type { RoleCode } from "@prisma/client";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      roles: RoleCode[];
    } & DefaultSession["user"];
  }

  interface User {
    roles?: RoleCode[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    roles?: RoleCode[];
  }
}
