import { requireUserRole } from "@/lib/authorization";
import TeacherLayoutShell from "./teacherLayoutShell";

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUserRole("teacher");

  return <TeacherLayoutShell>{children}</TeacherLayoutShell>;
}
