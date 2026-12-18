import { requireUser } from "@/lib/access";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("ADMIN");
  return children;
}
