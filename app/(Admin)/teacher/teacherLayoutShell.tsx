"use client";

import { PresenceHeartbeat } from "@/components/auth/presenceHeartbeat";
import { SessionRoleSync } from "@/components/auth/sessionRoleSync";
import { Switch } from "@/components/ui/switch";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type TeacherLayoutShellProps = {
  children: React.ReactNode;
};

export default function TeacherLayoutShell({
  children,
}: TeacherLayoutShellProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";
  const isActive = (path: string) =>
    path === "/teacher" ? pathname === "/teacher" : pathname?.startsWith(path);

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <PresenceHeartbeat />
      <SessionRoleSync requiredRole="teacher" />
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:flex">
          <div className="mb-10">
            <div className="text-2xl font-semibold">Teacher Studio</div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Creez et gerez vos lecons depuis votre espace enseignant.
            </p>
          </div>

          <nav className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <Link
              href="/teacher"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/teacher")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/teacher/lessons"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/teacher/lessons")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent"
              }`}
            >
              Mes lecons
            </Link>
            <Link
              href="/teacher/category"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/teacher/category")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent"
              }`}
            >
              Categories
            </Link>
            <Link
              href="/teacher/language"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/teacher/language")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent"
              }`}
            >
              Langues
            </Link>
          </nav>

          <div className="mt-auto rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Compte
            </p>
            <p className="mt-2 text-sm font-semibold">
              {session?.user?.name ?? session?.user?.email ?? "Teacher"}
            </p>
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                  Interface enseignant Vocaify
                </p>
                <h1 className="text-2xl font-semibold">
                  Pilotez votre contenu pedagogique
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  <span className="text-xs font-medium uppercase tracking-[0.20em] text-slate-500 dark:text-slate-400">
                    {mounted ? (isDark ? "Mode sombre" : "Mode clair") : "Mode"}
                  </span>
                  {mounted ? (
                    <Switch
                      checked={isDark}
                      onCheckedChange={() =>
                        setTheme(isDark ? "light" : "dark")
                      }
                      aria-label="Basculer le theme"
                    />
                  ) : (
                    <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
                  )}
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Teacher
                </div>
              </div>
            </div>
          </header>

          <main className="px-6 py-8 lg:px-8">
            <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Retrouvez ici vos statistiques, vos brouillons et vos lecons
                publiees.
              </p>
            </div>

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
