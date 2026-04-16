import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { CreateLessonForm } from "./createLessonForm";
import { deleteLessonAction } from "./lessonActions";
import { EditLessonForm } from "./editLessonForm";
import { LessonsFeedbackToast } from "./lessonsFeedbackToast";

type TeacherLessonsPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    lessonId?: string;
  };
};

const successMessages: Record<string, string> = {
  created: "La lecon a bien ete creee.",
  updated: "La lecon a bien ete mise a jour.",
  deleted: "La lecon a bien ete supprimee.",
};

const errorMessages: Record<string, string> = {
  unauthorized: "Vous devez etre connecte pour gerer vos lecons.",
  missing_fields:
    "Les champs obligatoires de la lecon doivent etre renseignes.",
  invalid_level: "Le niveau selectionne est invalide.",
  invalid_status: "Le statut selectionne est invalide.",
  invalid_numbers:
    "La duree, le prix et le nombre de places doivent etre valides.",
  missing_language: "La langue selectionnee est introuvable.",
  missing_category: "La categorie selectionnee est introuvable.",
  missing_lesson_id: "Impossible de retrouver la lecon ciblee.",
  lesson_not_found: "Cette lecon est introuvable ou ne vous appartient pas.",
  create_failed: "La creation de la lecon a echoue. Reessayez.",
  update_failed: "La mise a jour de la lecon a echoue. Reessayez.",
  delete_failed: "La suppression de la lecon a echoue. Reessayez.",
};

export default async function TeacherLessonsPage({
  searchParams,
}: TeacherLessonsPageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Session requise
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Connectez-vous pour gerer vos lecons
        </h2>
      </section>
    );
  }

  const teacher = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { id: true, name: true },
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

  const [languages, categories, lessons] = await Promise.all([
    prisma.language.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.category.findMany({
      where: { active: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.lesson.findMany({
      where: { teacherId: teacher.id },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        description: true,
        content: true,
        languageId: true,
        categoryId: true,
        level: true,
        duration: true,
        price: true,
        maxStudents: true,
        prerequisites: true,
        learningOutcomes: true,
        materials: true,
        status: true,
        updatedAt: true,
        language: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
  ]);

  const totalLessons = lessons.length;
  const activeLessons = lessons.filter(
    (lesson) => lesson.status === "Active",
  ).length;
  const draftLessons = lessons.filter(
    (lesson) => lesson.status === "Draft",
  ).length;
  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;
  const actionForm = searchParams?.form;
  const actionLessonId = searchParams?.lessonId;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionLessonId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <LessonsFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Gestion des lecons
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Mes lecons
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Creez, editez ou archivez vos propres lecons depuis l’espace
              teacher.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CreateLessonForm
              languages={languages}
              categories={categories}
              status={createStatus}
              shouldOpenOnLoad={
                actionForm === "create" && Boolean(errorMessage)
              }
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Vue d’ensemble
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {teacher.name ?? "Teacher"}, gerez votre catalogue
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:items-center">
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold">{totalLessons}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Actives
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeLessons}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Brouillons
              </p>
              <p className="mt-2 text-2xl font-semibold">{draftLessons}</p>
            </div>
          </div>
        </div>
      </section>

      {lessons.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Aucune lecon
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            Vous n’avez encore cree aucune lecon
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Commencez par creer votre premiere lecon depuis cette page.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Lecon</th>
                <th className="px-6 py-4 text-left font-medium">Categorie</th>
                <th className="px-6 py-4 text-left font-medium">Langue</th>
                <th className="px-6 py-4 text-left font-medium">Statut</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr
                  key={lesson.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {lesson.title}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {lesson.duration} min · {lesson.price.toFixed(2)} € ·{" "}
                      {lesson.maxStudents} places
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {lesson.category.name}
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {lesson.language.name}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${lesson.status === "Active" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : lesson.status === "Draft" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300" : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                    >
                      {lesson.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditLessonForm
                        lesson={lesson}
                        languages={languages}
                        categories={categories}
                        shouldOpenOnLoad={
                          actionForm === "update" &&
                          actionLessonId === lesson.id &&
                          Boolean(errorMessage)
                        }
                      />
                      <form action={deleteLessonAction.bind(null, lesson.id)}>
                        <Button
                          type="submit"
                          className="rounded-full border border-slate-200 bg-transparent px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Supprimer
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
