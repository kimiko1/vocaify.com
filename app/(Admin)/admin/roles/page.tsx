import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { CreateRoleForm } from "./createRoleForm";
import { deleteRoleAction } from "./roleActions";
import { RolesFeedbackToast } from "./rolesFeedbackToast";
import { EditRoleForm } from "./editRoleForm";

type Role = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  _count: {
    UserRole: number;
  };
};

type RolesPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    roleId?: string;
  };
};

const formatRoleStatus = (role: Role) =>
  role.status === "active" ? "Actif" : "En attente";

const statusClasses = (role: Role) =>
  role.status === "active"
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";

const successMessages: Record<string, string> = {
  created: "Le role a bien ete cree.",
  deleted: "Le role a bien ete supprime.",
  updated: "Le role a bien ete mis a jour.",
};

const errorMessages: Record<string, string> = {
  missing_fields: "Le nom du role est obligatoire.",
  invalid_status: "Le statut selectionne est invalide.",
  duplicate_role: "Un role avec ce nom existe deja.",
  missing_role_id: "Impossible de retrouver le role a modifier ou supprimer.",
  role_in_use:
    "Ce role est encore assigne a un ou plusieurs utilisateurs et ne peut pas etre supprime.",
  delete_failed: "La suppression du role a echoue. Reessayez.",
  update_failed: "La mise a jour du role a echoue. Reessayez.",
  unknown: "La creation du role a echoue. Reessayez.",
};

export default async function RolesPage({ searchParams }: RolesPageProps) {
  const roles = (await prisma.role.findMany({
    orderBy: [{ status: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      description: true,
      status: true,
      _count: {
        select: {
          UserRole: true,
        },
      },
    },
  })) as Role[];

  const totalRoles = roles.length;
  const activeRoles = roles.filter((role) => role.status === "active").length;
  const pendingRoles = roles.filter((role) => role.status !== "active").length;
  const assignedRoles = roles.filter((role) => role._count.UserRole > 0).length;
  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;
  const actionForm = searchParams?.form;
  const actionRoleId = searchParams?.roleId;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionRoleId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <RolesFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Gestion des roles
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Liste des roles
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Creez, modifiez ou supprimez les roles disponibles dans votre
              espace d’administration.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CreateRoleForm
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
            <label htmlFor="role-search" className="sr-only">
              Rechercher un role
            </label>
            <input
              id="role-search"
              type="search"
              placeholder="Rechercher par nom de role"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-600 dark:focus:ring-slate-800"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-4 sm:items-center">
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Total
              </p>
              <p className="mt-2 text-2xl font-semibold">{totalRoles}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Actifs
              </p>
              <p className="mt-2 text-2xl font-semibold">{activeRoles}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                En attente
              </p>
              <p className="mt-2 text-2xl font-semibold">{pendingRoles}</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Assignes
              </p>
              <p className="mt-2 text-2xl font-semibold">{assignedRoles}</p>
            </div>
          </div>
        </div>
      </section>

      {roles.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            Aucun role
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            Aucun role trouve
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Aucun role n’est encore present dans votre base de donnees. Vous
            pouvez en creer un depuis l’interface admin.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">Role</th>
                <th className="px-6 py-4 text-left font-medium">Statut</th>
                <th className="px-6 py-4 text-left font-medium">
                  Utilisateurs
                </th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr
                  key={role.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5">
                    <div className="font-semibold text-slate-900 dark:text-white">
                      {role.name}
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {role.description?.trim() || "Aucune description"}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(role)}`}
                    >
                      {formatRoleStatus(role)}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {role._count.UserRole}
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditRoleForm
                        role={role}
                        shouldOpenOnLoad={
                          actionForm === "update" &&
                          actionRoleId === role.id &&
                          Boolean(errorMessage)
                        }
                      />
                      <form action={deleteRoleAction.bind(null, role.id)}>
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
