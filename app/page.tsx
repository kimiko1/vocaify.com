"use client";
import { signIn, signOut, useSession } from "next-auth/react";
import { useState } from "react";

export default function RegisterPage() {
  const { data: session, status } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage("Compte créé avec succès !");
        setName("");
        setEmail("");
        setPassword("");
      } else {
        setMessage(data.error || "Une erreur est survenue");
      }
    } catch (error) {
      setMessage("Erreur de connexion");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 px-4 py-8">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200">
        <h1 className="text-3xl font-bold mb-6 text-center text-slate-900">
          Créer un compte
        </h1>
        <div className="mb-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold mb-2">Statut de session :</p>
          <p>
            Status : <span className="font-medium">{status}</span>
          </p>
          {session ? (
            <p className="mt-1 text-green-700">Connecté avec Google</p>
          ) : (
            <p className="mt-1 text-slate-500">
              Aucune session active. Connecte-toi pour voir les infos
              utilisateur.
            </p>
          )}
        </div>
        {session ? (
          <div className="mb-6 rounded-3xl border border-green-200 bg-green-50 p-4 text-sm text-slate-700">
            <p className="font-semibold mb-2">
              Utilisateur connecté via Google :
            </p>
            <p>Nom : {session.user?.name ?? "N/A"}</p>
            <p>Email : {session.user?.email ?? "N/A"}</p>
            {session.user?.image && (
              <img
                src={session.user.image}
                alt="Avatar"
                className="mt-3 h-12 w-12 rounded-full"
              />
            )}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              className="mt-4 inline-flex items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-900"
            >
              Se déconnecter
            </button>
            <pre className="mt-4 rounded-2xl bg-white p-3 text-xs text-slate-600">
              {JSON.stringify(session, null, 2)}
            </pre>
          </div>
        ) : null}
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              message.includes("succès")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 bg-black/10 p-6 rounded-lg"
        >
          <input
            type="text"
            placeholder="Nom complet"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            minLength={6}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Création en cours..." : "S'inscrire"}
          </button>
        </form>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => signIn("google", { callbackUrl: "/" })}
            className="w-full inline-flex items-center justify-center gap-2 border border-slate-300 py-2 rounded-lg hover:bg-slate-100 transition"
          >
            <span className="text-lg">🔵</span>
            Continuer avec Google
          </button>
        </div>
      </div>
    </div>
  );
}
