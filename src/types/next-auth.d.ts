import "next-auth";
declare module "next-auth" {
  interface Session {
    user: { id: string; role: "CITIZEN" | "ADMIN" | "TECHNICIAN" } & NonNullable<
      Session["user"]
    >;
  }
  interface User {
    role: "CITIZEN" | "ADMIN" | "TECHNICIAN";
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: "CITIZEN" | "ADMIN" | "TECHNICIAN";
  }
}
