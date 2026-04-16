import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { CreateLessonForm } from "./createLessonForm";
import { EditLessonForm } from "./editLessonForm";
import { deleteLessonAction } from "./lessonActions";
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
  created: "The lesson was created successfully.",
  updated: "The lesson was updated successfully.",
  deleted: "The lesson was deleted successfully.",
};

const errorMessages: Record<string, string> = {
  unauthorized: "You must be signed in to manage your lessons.",
  missing_fields: "Required lesson fields must be filled in.",
  invalid_level: "The selected level is invalid.",
  invalid_status: "The selected status is invalid.",
  invalid_numbers: "Duration, price, and number of seats must be valid.",
  missing_language: "The selected language could not be found.",
  missing_category: "The selected category could not be found.",
  missing_lesson_id: "Unable to find the target lesson.",
  lesson_not_found: "This lesson could not be found or does not belong to you.",
  create_failed: "Creating the lesson failed. Please try again.",
  update_failed: "Updating the lesson failed. Please try again.",
  delete_failed: "Deleting the lesson failed. Please try again.",
};

export default async function TeacherLessonsPage({
  searchParams,
}: TeacherLessonsPageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Session required
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Sign in to manage your lessons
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
          Profile not found
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          No teacher profile matches this session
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
              Lesson management
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              My lessons
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Create, edit, or archive your own lessons from the teacher
              workspace.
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
              Overview
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {teacher.name ?? "Teacher"}, manage your catalog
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
                Active
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeLessons}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Drafts
              </p>
              <p className="mt-2 text-2xl font-semibold">{draftLessons}</p>
            </div>
          </div>
        </div>
      </section>

      {lessons.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            No lessons
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            You have not created any lessons yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Start by creating your first lesson from this page.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Lesson</th>
                <th className="px-6 py-4 text-left font-medium">Category</th>
                <th className="px-6 py-4 text-left font-medium">Language</th>
                <th className="px-6 py-4 text-left font-medium">Status</th>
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
                          Delete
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
