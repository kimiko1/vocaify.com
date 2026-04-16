import { requireUserRole } from "@/lib/authorization";
import AdminLayoutShell from "./adminLayoutShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUserRole("admin");

  return <AdminLayoutShell>{children}</AdminLayoutShell>;
}
