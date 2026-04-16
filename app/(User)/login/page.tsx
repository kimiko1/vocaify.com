import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import LoginForm from "./loginForm";

function normalizeRole(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function resolveDashboardPath(role: string | null | undefined) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "teacher") {
    return "/teacher";
  }

  if (normalizedRole === "admin") {
    return "/admin";
  }

  return "/forbidden";
}

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user?.email) {
    redirect(resolveDashboardPath(session.user.role));
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#eef7ff_0%,#f8fbff_32%,#ffffff_100%)] px-4 py-8 text-slate-950 dark:bg-[linear-gradient(180deg,#020617_0%,#071126_35%,#020617_100%)] dark:text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.20),transparent_40%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_28%),radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.8),transparent_45%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_34%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_28%),radial-gradient(circle_at_50%_18%,rgba(30,41,59,0.55),transparent_46%)]" />
      <div className="pointer-events-none absolute left-[-6rem] top-28 h-52 w-52 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute right-[-5rem] top-56 h-64 w-64 rounded-full bg-cyan-200/35 blur-3xl dark:bg-cyan-500/10" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:items-center">
        <section className="rounded-[2.5rem] border border-white/80 bg-white/70 p-8 shadow-[0_28px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/50 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/20 dark:text-sky-300">
            Vocaify access
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Sign in to get back to your learning space.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
            Access your learning paths, the teacher workspace, or the admin
            panel from a clear and fast interface aligned with the Vocaify
            style.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 dark:text-sky-300">
                Credentials
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Email and password sign-in when you want the fastest path.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 dark:text-sky-300">
                Google
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                One click is enough if your account is already linked.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-700 dark:text-sky-300">
                Role-based
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Automatic redirect to the workspace that matches your role.
              </p>
            </div>
          </div>
        </section>

        <LoginForm />
      </div>
    </main>
  );
}
