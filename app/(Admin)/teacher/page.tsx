import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import Link from "next/link";
import { authOptions } from "@/lib/auth";

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(value);

export default async function TeacherDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Session requise
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Connectez-vous pour acceder a l’espace teacher
        </h2>
      </section>
    );
  }

  const teacher = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      name: true,
      lessons: {
        orderBy: { updatedAt: "desc" },
        take: 5,
        select: {
          id: true,
          title: true,
          status: true,
          updatedAt: true,
          category: { select: { name: true } },
          language: { select: { name: true } },
        },
      },
    },
  });

  if (!teacher) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Profil introuvable
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Aucun profil enseignant correspondant a cette session
        </h2>
      </section>
    );
  }

  const [totalLessons, activeLessons, draftLessons, archivedLessons] =
    await Promise.all([
      prisma.lesson.count({ where: { teacherId: teacher.id } }),
      prisma.lesson.count({
        where: { teacherId: teacher.id, status: "Active" },
      }),
      prisma.lesson.count({
        where: { teacherId: teacher.id, status: "Draft" },
      }),
      prisma.lesson.count({
        where: { teacherId: teacher.id, status: "Archived" },
      }),
    ]);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-6 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_35%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] p-6 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_35%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:p-8">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Vue d’ensemble
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Bonjour {teacher.name ?? "Teacher"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Gere tes lecons, suis leur statut editorial et garde un oeil sur
              tes contenus les plus recents.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/teacher/lessons"
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300"
              >
                Gerer mes lecons
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total lecons
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {totalLessons}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Actives
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {activeLessons}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Brouillons
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {draftLessons}
              </p>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Archivees
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {archivedLessons}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Activite recente
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              Dernieres lecons modifiees
            </h2>
          </div>
          <Link
            href="/teacher/lessons"
            className="text-sm font-medium text-slate-600 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
          >
            Voir tout
          </Link>
        </div>

        <div className="mt-6 space-y-4">
          {teacher.lessons.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              Aucune lecon pour le moment.
            </div>
          ) : (
            teacher.lessons.map((lesson) => (
              <div
                key={lesson.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {lesson.title}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {lesson.category.name} · {lesson.language.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {lesson.status}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Modifiee le {formatDate(lesson.updatedAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
