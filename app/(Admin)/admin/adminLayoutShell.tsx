"use client";

import { PresenceHeartbeat } from "@/components/auth/presenceHeartbeat";
import { SessionRoleSync } from "@/components/auth/sessionRoleSync";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type AdminLayoutShellProps = {
  children: React.ReactNode;
};

export default function AdminLayoutShell({ children }: AdminLayoutShellProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = theme === "dark";

  const isActive = (path: string) =>
    path === "/admin" ? pathname === "/admin" : pathname?.startsWith(path);

  const handleThemeToggle = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <PresenceHeartbeat />
      <SessionRoleSync requiredRole="admin" />
      <div className="flex min-h-screen">
        <aside className="hidden w-72 flex-col border-r border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:flex">
          <div className="mb-10">
            <div className="text-2xl font-semibold">Admin Panel</div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Gestion du site et statistiques.
            </p>
          </div>

          <nav className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
            <Link
              href="/admin"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 hover:border-slate-300 dark:hover:bg-slate-800 ${
                isActive("/admin")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent dark:bg-transparent"
              }`}
            >
              Dashboard
            </Link>
            <Link
              href="/admin/roles"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/admin/roles")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent dark:bg-transparent"
              }`}
            >
              Roles
            </Link>
            <Link
              href="/admin/users"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/admin/users")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent dark:bg-transparent"
              }`}
            >
              Users
            </Link>
            <Link
              href="/admin/lessons"
              className={`block rounded-2xl px-4 py-3 transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                isActive("/admin/lessons")
                  ? "border border-slate-300 bg-slate-100 font-medium dark:border-slate-700 dark:bg-slate-950"
                  : "border border-transparent bg-transparent dark:bg-transparent"
              }`}
            >
              Lessons
            </Link>
          </nav>

          <div className="mt-auto rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Statut
            </p>
            <p className="mt-2 text-sm font-semibold">En ligne</p>
          </div>
        </aside>

        <div className="flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-6 py-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                  Interface admin Vocaify
                </p>
                <h1 className="text-2xl font-semibold">
                  Bienvenue sur le tableau de bord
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
                      onCheckedChange={handleThemeToggle}
                      aria-label="Basculer le thème"
                    />
                  ) : (
                    <div className="h-5 w-12 rounded-full bg-slate-200 dark:bg-slate-700" />
                  )}
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  Admin
                </div>
              </div>
            </div>
          </header>

          <main className="px-6 py-8 lg:px-8">
            <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Utilisez la barre latérale pour accéder rapidement aux sections
                d&apos;administration.
              </p>
            </div>

            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
