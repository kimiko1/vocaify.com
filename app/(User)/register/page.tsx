import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import RegisterForm from "./registerForm";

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

export default async function RegisterPage() {
  const session = await getServerSession(authOptions);

  if (session?.user?.email) {
    redirect(resolveDashboardPath(session.user.role));
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(180deg,#fff7ed_0%,#fffaf5_30%,#ffffff_100%)] px-4 py-8 text-slate-950 dark:bg-[linear-gradient(180deg,#020617_0%,#111827_35%,#020617_100%)] dark:text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[30rem] bg-[radial-gradient(circle_at_top_left,rgba(251,146,60,0.18),transparent_40%),radial-gradient(circle_at_top_right,rgba(250,204,21,0.16),transparent_28%),radial-gradient(circle_at_50%_18%,rgba(255,255,255,0.82),transparent_45%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(249,115,22,0.18),transparent_34%),radial-gradient(circle_at_top_right,rgba(245,158,11,0.12),transparent_28%),radial-gradient(circle_at_50%_18%,rgba(30,41,59,0.55),transparent_46%)]" />
      <div className="pointer-events-none absolute left-[-5rem] top-32 h-52 w-52 rounded-full bg-orange-200/40 blur-3xl dark:bg-orange-500/10" />
      <div className="pointer-events-none absolute right-[-4rem] top-56 h-64 w-64 rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-500/10" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(380px,0.95fr)] lg:items-center">
        <section className="rounded-[2.5rem] border border-white/80 bg-white/70 p-8 shadow-[0_28px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/50 lg:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-orange-700 dark:border-orange-900/40 dark:bg-orange-950/20 dark:text-orange-300">
            Vocaify onboarding
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl lg:text-6xl">
            Create your account to start your journey on Vocaify.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
            Join the platform, prepare access to lessons, and step into a
            learning environment built for users, teachers, and admins.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-700 dark:text-orange-300">
                Simple
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Name, email, password, and your account is ready in seconds.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-700 dark:text-orange-300">
                Evolutif
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Your account can later be linked to a role depending on how you
                use the platform.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/70">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-700 dark:text-orange-300">
                Pret a entrer
              </p>
              <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Once created, you can go back to login and sign in with your
                credentials.
              </p>
            </div>
          </div>
        </section>

        <RegisterForm />
      </div>
    </main>
  );
}
