import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { CategoriesFeedbackToast } from "./categoriesFeedbackToast";
import { deleteCategoryAction } from "./categoryActions";
import { CreateCategoryForm } from "./createCategoryForm";
import { EditCategoryForm } from "./editCategoryForm";

type TeacherCategoryPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    categoryId?: string;
  };
};

const successMessages: Record<string, string> = {
  created: "The category was created successfully.",
  updated: "The category was updated successfully.",
  deleted: "The category was deleted successfully.",
};

const errorMessages: Record<string, string> = {
  unauthorized: "You must be signed in to manage categories.",
  missing_name: "The category name is required.",
  missing_category_id: "Unable to find the target category.",
  category_not_found: "This category could not be found.",
  duplicate: "A category with this name already exists.",
  in_use: "This category is already used by lessons.",
  create_failed: "Creating the category failed. Please try again.",
  update_failed: "Updating the category failed. Please try again.",
  delete_failed: "Deleting the category failed. Please try again.",
};

export default async function TeacherCategoryPage({
  searchParams,
}: TeacherCategoryPageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Session required
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Sign in to manage your categories
        </h2>
      </section>
    );
  }

  const [teacher, categories] = await Promise.all([
    prisma.user.findUnique({
      where: { email: session.user.email },
      select: { name: true },
    }),
    prisma.category.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        description: true,
        color: true,
        active: true,
        updatedAt: true,
        _count: { select: { lessons: true } },
      },
    }),
  ]);

  const totalCategories = categories.length;
  const activeCategories = categories.filter(
    (category) => category.active,
  ).length;
  const usedCategories = categories.filter(
    (category) => category._count.lessons > 0,
  ).length;
  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;
  const actionForm = searchParams?.form;
  const actionCategoryId = searchParams?.categoryId;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionCategoryId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <CategoriesFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Learning taxonomy
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Categories
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Structure your lessons with clear, reusable, and easy-to-maintain
              categories.
            </p>
          </div>
          <CreateCategoryForm
            status={createStatus}
            shouldOpenOnLoad={actionForm === "create" && Boolean(errorMessage)}
          />
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Overview
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {teacher?.name ?? "Teacher"}, manage your category library
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:items-center">
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold">{totalCategories}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Actives
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeCategories}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Used
              </p>
              <p className="mt-2 text-2xl font-semibold">{usedCategories}</p>
            </div>
          </div>
        </div>
      </section>

      {categories.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            No categories
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            You have not created any categories yet
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Add your first categories to feed the lesson creation form.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Category</th>
                <th className="px-6 py-4 text-left font-medium">Difficulty</th>
                <th className="px-6 py-4 text-left font-medium">Status</th>
                <th className="px-6 py-4 text-left font-medium">Lessons</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr
                  key={category.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <span
                        className="size-3 rounded-full border border-slate-200 dark:border-slate-700"
                        style={{ backgroundColor: category.color ?? "#cbd5e1" }}
                      />
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {category.name}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">
                          {category.description ?? "No description"}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${category.active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                    >
                      {category.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {category._count.lessons}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditCategoryForm
                        category={category}
                        shouldOpenOnLoad={
                          actionForm === "update" &&
                          actionCategoryId === category.id &&
                          Boolean(errorMessage)
                        }
                      />
                      <form
                        action={deleteCategoryAction.bind(null, category.id)}
                      >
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
