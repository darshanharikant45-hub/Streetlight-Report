import "next-auth";
declare module "next-auth" {
  interface Session {
    user: { id: string; role: "CITIZEN" | "ADMIN" } & NonNullable<
      Session["user"]
    >;
  }
  interface User {
    role: "CITIZEN" | "ADMIN";
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "CITIZEN" | "ADMIN";
  }
}
