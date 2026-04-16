import { prisma } from "@/lib/prisma";
import Link from "next/link";

const ACTIVE_PRESENCE_WINDOW_MINUTES = 5;

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);

const formatRelativeDays = (value: Date) => {
  const now = new Date();
  const diffInDays = Math.max(
    0,
    Math.round((now.getTime() - value.getTime()) / (1000 * 60 * 60 * 24)),
  );

  if (diffInDays === 0) {
    return "Aujourd’hui";
  }

  if (diffInDays === 1) {
    return "Hier";
  }

  return `Il y a ${diffInDays} jours`;
};

const percentage = (value: number, total: number) => {
  if (total === 0) {
    return 0;
  }

  return Math.round((value / total) * 100);
};

type RecentUser = {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: Date | null;
  createdAt: Date;
};

const formatRelativeMinutes = (value: Date) => {
  const diffInMinutes = Math.max(
    0,
    Math.round((Date.now() - value.getTime()) / (1000 * 60)),
  );

  if (diffInMinutes <= 1) {
    return "À l’instant";
  }

  if (diffInMinutes < 60) {
    return `Il y a ${diffInMinutes} min`;
  }

  const diffInHours = Math.round(diffInMinutes / 60);

  if (diffInHours === 1) {
    return "Il y a 1 h";
  }

  return `Il y a ${diffInHours} h`;
};

type RecentPresence = {
  id: string;
  lastSeenAt: Date;
  lastPath: string | null;
  user: {
    name: string | null;
    email: string | null;
    role: {
      name: string;
    } | null;
  };
};

export default async function Dashboard() {
  const activePresenceThreshold = new Date(
    Date.now() - ACTIVE_PRESENCE_WINDOW_MINUTES * 60 * 1000,
  );

  const [
    totalUsers,
    verifiedUsers,
    pendingUsers,
    passwordUsers,
    activeUsers,
    linkedAccounts,
    recentUsers,
    recentPresence,
    providerAccounts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: {
        emailVerified: { not: null },
      },
    }),
    prisma.user.count({
      where: {
        emailVerified: null,
      },
    }),
    prisma.user.count({
      where: {
        password: { not: null },
      },
    }),
    prisma.userPresence.count({
      where: {
        lastSeenAt: { gte: activePresenceThreshold },
      },
    }),
    prisma.account.count(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        createdAt: true,
      },
    }),
    prisma.userPresence.findMany({
      where: {
        lastSeenAt: { gte: activePresenceThreshold },
      },
      orderBy: { lastSeenAt: "desc" },
      take: 5,
      select: {
        id: true,
        lastSeenAt: true,
        lastPath: true,
        user: {
          select: {
            name: true,
            email: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    }),
    prisma.account.groupBy({
      by: ["provider"],
      _count: {
        provider: true,
      },
      orderBy: {
        _count: {
          provider: "desc",
        },
      },
    }),
  ]);

  const verifiedRate = percentage(verifiedUsers, totalUsers);
  const passwordRate = percentage(passwordUsers, totalUsers);
  const oauthCoverage = percentage(linkedAccounts, totalUsers);

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-6 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_35%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] p-6 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_35%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] lg:grid-cols-[minmax(0,1.2fr)_minmax(320px,0.8fr)] lg:p-8">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Vue d’ensemble
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Dashboard admin
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Surveille la croissance des comptes, l’activité des sessions et
              l’adoption de l’authentification depuis un seul écran.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/admin/users"
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300"
              >
                Gérer les utilisateurs
              </Link>
              <Link
                href="/admin/lessons"
                className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Ouvrir les leçons
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Comptes
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {totalUsers}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {verifiedUsers} vérifiés, {pendingUsers} en attente
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Utilisateurs en ligne
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {activeUsers}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                vus dans les {ACTIVE_PRESENCE_WINDOW_MINUTES} dernières minutes
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Vérification
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {verifiedRate}%
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                des comptes ont validé leur email
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white/80 p-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Couverture OAuth
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
                {oauthCoverage}%
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                {linkedAccounts} liaisons OAuth pour {totalUsers} comptes
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(320px,0.8fr)]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
                Nouveaux comptes
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
                Arrivées récentes
              </h2>
            </div>
            <Link
              href="/admin/users"
              className="text-sm font-medium text-slate-600 transition hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
            >
              Voir tout
            </Link>
          </div>

          <div className="mt-6 space-y-4">
            {recentUsers.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                Aucun utilisateur récent à afficher.
              </div>
            ) : (
              recentUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {user.name ?? "Utilisateur inconnu"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {user.email ?? "Email indisponible"}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        user.emailVerified
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                      }`}
                    >
                      {user.emailVerified ? "Actif" : "En attente"}
                    </span>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {formatRelativeDays(user.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Activité sessions
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              Présence en direct
            </h2>
          </div>

          <div className="mt-6 space-y-4">
            {recentPresence.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                Aucun utilisateur en ligne sur la fenêtre récente.
              </div>
            ) : (
              recentPresence.map((presence) => (
                <div
                  key={presence.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {presence.user.name ?? "Utilisateur inconnu"}
                      </p>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        {presence.user.email ?? "Email indisponible"}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="inline-flex rounded-full bg-slate-200 px-2.5 py-1 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {presence.user.role?.name ?? "Sans role"}
                        </span>
                        {presence.lastPath ? (
                          <span className="inline-flex rounded-full bg-sky-100 px-2.5 py-1 font-medium text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                            {presence.lastPath}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                      <p>{formatRelativeMinutes(presence.lastSeenAt)}</p>
                      <p className="mt-1">
                        Vu le {formatDate(presence.lastSeenAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Santé de la plateforme
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
              Adoption auth
            </h2>
          </div>

          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-slate-600 dark:text-slate-400">
                  Comptes avec mot de passe
                </span>
                <span className="font-semibold text-slate-950 dark:text-white">
                  {passwordUsers}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-2 rounded-full bg-slate-950 dark:bg-slate-200"
                  style={{ width: `${passwordRate}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {passwordRate}% des comptes utilisent une authentification par
                mot de passe.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Fournisseurs OAuth
              </p>
              <div className="mt-3 space-y-3">
                {providerAccounts.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Aucun fournisseur OAuth connecté pour le moment.
                  </p>
                ) : (
                  providerAccounts.map((provider) => (
                    <div
                      key={provider.provider}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="capitalize text-slate-600 dark:text-slate-400">
                        {provider.provider}
                      </span>
                      <span className="font-semibold text-slate-950 dark:text-white">
                        {provider._count.provider}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
