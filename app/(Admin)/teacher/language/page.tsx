import { Button } from "@/components/ui/button";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { CreateLanguageForm } from "./createLanguageForm";
import { deleteLanguageAction } from "./languageActions";
import { EditLanguageForm } from "./editLanguageForm";
import { LanguagesFeedbackToast } from "./languagesFeedbackToast";

type TeacherLanguagePageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    languageId?: string;
  };
};

const successMessages: Record<string, string> = {
  created: "La langue a bien ete creee.",
  updated: "La langue a bien ete mise a jour.",
  deleted: "La langue a bien ete supprimee.",
};

const errorMessages: Record<string, string> = {
  unauthorized: "Vous devez etre connecte pour gerer les langues.",
  missing_fields: "Le nom et le code de la langue sont obligatoires.",
  missing_language_id: "Impossible de retrouver la langue ciblee.",
  language_not_found: "Cette langue est introuvable.",
  duplicate: "Une langue avec ce nom ou ce code existe deja.",
  in_use: "Cette langue est deja utilisee par des lecons.",
  create_failed: "La creation de la langue a echoue. Reessayez.",
  update_failed: "La mise a jour de la langue a echoue. Reessayez.",
  delete_failed: "La suppression de la langue a echoue. Reessayez.",
};

export default async function TeacherLanguagePage({
  searchParams,
}: TeacherLanguagePageProps) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
          Session requise
        </p>
        <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
          Connectez-vous pour gerer vos langues
        </h2>
      </section>
    );
  }

  const [teacher, languages] = await Promise.all([
    prisma.user.findUnique({
      where: { email: session.user.email },
      select: { name: true },
    }),
    prisma.language.findMany({
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        name: true,
        code: true,
        flagSvg: true,
        active: true,
        _count: { select: { lessons: true } },
      },
    }),
  ]);

  const totalLanguages = languages.length;
  const activeLanguages = languages.filter(
    (language) => language.active,
  ).length;
  const usedLanguages = languages.filter(
    (language) => language._count.lessons > 0,
  ).length;
  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;
  const actionForm = searchParams?.form;
  const actionLanguageId = searchParams?.languageId;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionLanguageId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <LanguagesFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Configuration linguistique
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Langues
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Maintenez la liste des langues disponibles pour les nouvelles
              lecons.
            </p>
          </div>
          <CreateLanguageForm
            status={createStatus}
            shouldOpenOnLoad={actionForm === "create" && Boolean(errorMessage)}
          />
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Vue d’ensemble
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-white">
              {teacher?.name ?? "Teacher"}, gerez vos langues disponibles
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 sm:items-center">
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold">{totalLanguages}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Actives
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeLanguages}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Utilisees
              </p>
              <p className="mt-2 text-2xl font-semibold">{usedLanguages}</p>
            </div>
          </div>
        </div>
      </section>

      {languages.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Aucune langue
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            Vous n’avez encore cree aucune langue
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Ajoutez vos langues pour alimenter le formulaire de creation des
            lecons.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Langue</th>
                <th className="px-6 py-4 text-left font-medium">Code</th>
                <th className="px-6 py-4 text-left font-medium">Statut</th>
                <th className="px-6 py-4 text-left font-medium">Lecons</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {languages.map((language) => (
                <tr
                  key={language.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {language.name}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {language.flagSvg ? "SVG renseigne" : "Aucun SVG"}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {language.code}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${language.active ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300" : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}
                    >
                      {language.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {language._count.lessons}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditLanguageForm
                        language={language}
                        shouldOpenOnLoad={
                          actionForm === "update" &&
                          actionLanguageId === language.id &&
                          Boolean(errorMessage)
                        }
                      />
                      <form
                        action={deleteLanguageAction.bind(null, language.id)}
                      >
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
