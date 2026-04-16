import Link from "next/link";

type ForbiddenPageProps = {
  searchParams?: {
    required?: string;
  };
};

const roleLabels: Record<string, string> = {
  admin: "Admin",
  teacher: "Teacher",
};

export default function ForbiddenPage({ searchParams }: ForbiddenPageProps) {
  const requiredRole =
    searchParams?.required && roleLabels[searchParams.required]
      ? roleLabels[searchParams.required]
      : null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6 py-16 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <section className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-10">
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-slate-500 dark:text-slate-400">
          Access denied
        </p>
        <h1 className="mt-4 text-3xl font-semibold text-slate-950 dark:text-white">
          You do not have permission to access this area
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">
          This part of the application is reserved for signed-in users with the
          correct role.
          {requiredRole ? ` Required role: ${requiredRole}.` : ""}
        </p>
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          If you believe this is a mistake, check the role assigned to your
          account in the admin area.
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300"
          >
            Back to home
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Sign in again
          </Link>
        </div>
      </section>
    </main>
  );
}
