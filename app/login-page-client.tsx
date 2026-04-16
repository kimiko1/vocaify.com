"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function LoginPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const authError = searchParams.get("error");
  const authErrorMessage =
    authError === "OAuthAccountNotLinked"
      ? "Un compte existe deja avec cet email. La connexion Google est maintenant autorisee sur le meme email, retente une fois."
      : authError
        ? "La connexion a echoue. Reessaie."
        : "";

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterLoading(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        setMessage("Compte cree avec succes. Connecte-toi maintenant.");
        setRegisterName("");
        setRegisterEmail("");
        setRegisterPassword("");
        setLoginEmail(registerEmail);
      } else {
        setError(data.error || "Une erreur est survenue");
      }
    } catch {
      setError("Erreur de connexion");
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setMessage("");
    setError("");

    const result = await signIn("credentials", {
      email: loginEmail,
      password: loginPassword,
      redirect: false,
    });

    setLoginLoading(false);

    if (result?.error) {
      setError("Email ou mot de passe invalide.");
      return;
    }

    router.push("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#dbeafe,_#f8fafc_40%,_#ffffff_100%)] px-4 py-10 dark:bg-[radial-gradient(circle_at_top,_#1e293b,_#020617_45%,_#020617_100%)]">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-[0_30px_80px_rgba(15,23,42,0.12)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
          <p className="text-sm font-medium uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
            Vocaify
          </p>
          <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
            Une page de connexion qui marche, avec email, mot de passe et
            Google.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
            Tu peux te connecter avec un compte cree depuis cette page ou passer
            par Google. Une fois connecte, tu es redirige vers l&apos;admin.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Session
              </div>
              <div className="mt-2 text-lg font-semibold capitalize text-slate-900 dark:text-slate-50">
                {status}
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Providers
              </div>
              <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">
                Google + Credentials
              </div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                Redirect
              </div>
              <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-50">
                /admin
              </div>
            </div>
          </div>

          {session ? (
            <div className="mt-8 rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                Session active
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-slate-50">
                {session.user?.name ?? "Utilisateur connecte"}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {session.user?.email ?? "Email indisponible"}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/admin")}
                  className="rounded-full bg-slate-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                >
                  Aller au dashboard
                </button>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
                >
                  Se deconnecter
                </button>
              </div>
            </div>
          ) : null}
        </section>

        <section className="space-y-6">
          <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
            <h2 className="text-2xl font-semibold text-slate-950 dark:text-slate-50">
              Connexion
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Connecte-toi avec ton compte existant.
            </p>

            {message ? (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                {message}
              </div>
            ) : null}
            {error || authErrorMessage ? (
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
                {error || authErrorMessage}
              </div>
            ) : null}

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-200"
                required
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-200"
                required
              />
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full rounded-2xl bg-slate-950 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                {loginLoading ? "Connexion..." : "Se connecter"}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-slate-400">
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span>ou</span>
              <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/admin" })}
              className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              Continuer avec Google
            </button>
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white/90 p-8 shadow-[0_24px_60px_rgba(15,23,42,0.10)] backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
            <h2 className="text-2xl font-semibold text-slate-950 dark:text-slate-50">
              Creer un compte
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Si tu n&apos;as pas encore de compte credentials, cree-le ici.
            </p>
            <form onSubmit={handleRegister} className="mt-6 space-y-4">
              <input
                type="text"
                placeholder="Nom complet"
                value={registerName}
                onChange={(e) => setRegisterName(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-200"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={registerEmail}
                onChange={(e) => setRegisterEmail(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-200"
                required
              />
              <input
                type="password"
                placeholder="Mot de passe"
                value={registerPassword}
                onChange={(e) => setRegisterPassword(e.target.value)}
                className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50 dark:focus:border-slate-200"
                required
                minLength={6}
              />
              <button
                type="submit"
                disabled={registerLoading}
                className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900"
              >
                {registerLoading ? "Creation..." : "Creer mon compte"}
              </button>
            </form>
            // deconnection
            <form action="">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="mt-4 w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                Se deconnecter
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
