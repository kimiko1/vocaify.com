import { BookOpen } from "lucide-react";
import dynamic from "next/dynamic";
import CardsDisplay from "./(Home)/cardsNavigations";
import RewiewsDisplay from "./(Home)/reviews";

const HomeHeaderAuth = dynamic(
  () =>
    import("@/components/auth/home-header-auth").then(
      (module) => module.HomeHeaderAuth,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800/80" />
    ),
  },
);

export default function HomePage() {
  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[linear-gradient(180deg,#f3f9ff_0%,#f8fbff_28%,#ffffff_100%)] text-slate-950 dark:bg-[linear-gradient(180deg,#020617_0%,#071126_35%,#020617_100%)] dark:text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] bg-[radial-gradient(circle_at_top_left,rgba(14,165,233,0.20),transparent_42%),radial-gradient(circle_at_top_right,rgba(59,130,246,0.16),transparent_30%),radial-gradient(circle_at_50%_20%,rgba(255,255,255,0.7),transparent_50%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),transparent_36%),radial-gradient(circle_at_top_right,rgba(14,165,233,0.12),transparent_26%),radial-gradient(circle_at_50%_20%,rgba(30,41,59,0.55),transparent_48%)]" />
      <div className="pointer-events-none absolute left-[-8rem] top-36 h-56 w-56 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute right-[-5rem] top-72 h-64 w-64 rounded-full bg-cyan-200/40 blur-3xl dark:bg-cyan-500/10" />

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8 lg:pb-28">
        <header className="sticky top-4 z-20 mb-10 rounded-full border border-white/70 bg-white/75 px-4 py-3 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/55 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#0f172a,#0284c7)] text-white shadow-lg shadow-sky-500/20">
                <BookOpen className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-[0.22em] text-slate-500 dark:text-slate-400">
                  VOCAIFY
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Learning hub pour contenus et operations
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-sm">
              <HomeHeaderAuth />
            </div>
          </div>
        </header>

        <CardsDisplay />
        <RewiewsDisplay />

        {/* TODO: REVIEWS */}
      </div>
    </main>
  );
}
