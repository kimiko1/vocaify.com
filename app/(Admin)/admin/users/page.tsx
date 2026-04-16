import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { CreateUserForm } from "./createUserForm";
import { EditUserForm } from "./editUserForm";
import { deleteUserAction } from "./userActions";
import { UsersFeedbackToast } from "./usersFeedbackToast";

type User = {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: Date | null;
  role: {
    name: string;
  } | null;
};

type Role = {
  id: string;
  name: string;
};

type UsersPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    userId?: string;
  };
};

const formatUserRole = (user: User) => user.role?.name ?? "Sans role";

const formatUserStatus = (user: User) =>
  user.emailVerified ? "Actif" : "En attente";

const statusClasses = (user: User) =>
  user.emailVerified
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";

const successMessages: Record<string, string> = {
  created: "L’utilisateur a bien ete cree.",
  deleted: "L’utilisateur a bien ete supprime.",
  updated: "L’utilisateur a bien ete mis a jour.",
};

const errorMessages: Record<string, string> = {
  missing_fields: "Le nom, l’email et le mot de passe sont obligatoires.",
  invalid_email: "L’adresse email n’est pas valide.",
  weak_password: "Le mot de passe doit contenir au moins 8 caracteres.",
  missing_role: "Le role est obligatoire.",
  invalid_role: "Le role selectionne est introuvable.",
  duplicate_email: "Un utilisateur avec cet email existe deja.",
  missing_user_id: "Impossible de retrouver l’utilisateur a supprimer.",
  delete_failed: "La suppression de l’utilisateur a echoue. Reessayez.",
  invalid_verification_status:
    "Le statut de verification selectionne est invalide.",
  update_failed: "La mise a jour de l’utilisateur a echoue. Reessayez.",
  unknown: "La creation de l’utilisateur a echoue. Reessayez.",
};

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const roles = (await prisma.role.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
    },
  })) as Role[];

  const users = (await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      emailVerified: true,
      role: {
        select: {
          name: true,
        },
      },
    },
  })) as User[];

  const totalUsers = users.length;
  const activeUsers = users.filter(
    (user) => user.emailVerified !== null,
  ).length;
  const pendingUsers = totalUsers - activeUsers;
  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;
  const actionForm = searchParams?.form;
  const actionUserId = searchParams?.userId;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionUserId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <UsersFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Gestion des utilisateurs
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Liste des comptes
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              modifiez ou désactivez des utilisateurs dans votre espace
              d’administration.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CreateUserForm
              roles={roles}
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
          <div className="flex-1">
            <label htmlFor="user-search" className="sr-only">
              Rechercher un utilisateur
            </label>
            <input
              id="user-search"
              type="search"
              placeholder="Rechercher par nom ou email"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-600 dark:focus:ring-slate-800"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3 sm:items-center">
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold">{totalUsers}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Vérifiés
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeUsers}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                En attente
              </p>
              <p className="mt-2 text-2xl font-semibold">{pendingUsers}</p>
            </div>
          </div>
        </div>
      </section>

      {users.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Aucun utilisateur
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            Aucun compte trouvé
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Aucun utilisateur n’est encore inscrit dans votre base de données.
            Vous pouvez ajouter un nouvel utilisateur ou revenir plus tard.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Utilisateur</th>
                <th className="px-6 py-4 text-left font-medium">Rôle</th>
                <th className="px-6 py-4 text-left font-medium">Statut</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {user.name ?? "Utilisateur inconnu"}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {user.email ?? "-"}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {formatUserRole(user)}
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(user)}`}
                    >
                      {formatUserStatus(user)}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditUserForm
                        user={user}
                        shouldOpenOnLoad={
                          actionForm === "update" && actionUserId === user.id
                        }
                      />
                      <form action={deleteUserAction.bind(null, user.id)}>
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
