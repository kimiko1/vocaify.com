"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, LogOut, Sparkles } from "lucide-react";
import { getSession, signIn, signOut, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

function normalizeRole(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

function resolveDashboardPath(role: string | null | undefined) {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === "teacher") {
    return "/teacher";
  }

  if (normalizedRole === "admin") {
    return "/admin";
  }

  return "/";
}

export default function HomeAuthPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const authError = searchParams.get("error");
  const authErrorMessage =
    authError === "OAuthAccountNotLinked"
      ? "An account already exists with this email. Try the same sign-in method again or reconnect Google for this account."
      : authError
        ? "Sign-in failed. Please try again."
        : "";

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginLoading(true);
    setError("");
    setMessage("");

    const result = await signIn("credentials", {
      email: loginEmail,
      password: loginPassword,
      redirect: false,
    });

    if (result?.error) {
      setLoginLoading(false);
      setError("Invalid email or password.");
      return;
    }

    const refreshedSession = await getSession();
    const dashboardPath = resolveDashboardPath(refreshedSession?.user?.role);

    setLoginLoading(false);
    router.push(dashboardPath);
    router.refresh();
  };

  const handleRegister = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegisterLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: registerName,
          email: registerEmail,
          password: registerPassword,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Unable to create the account.");
        return;
      }

      setMessage("Account created. You can sign in now.");
      setLoginEmail(registerEmail);
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
    } catch {
      setError("Network error while creating the account.");
    } finally {
      setRegisterLoading(false);
    }
  };

  if (status === "authenticated" && session?.user) {
    const dashboardPath = resolveDashboardPath(session.user.role);
    const roleLabel = normalizeRole(session.user.role) || "member";

    return (
      <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/85 shadow-[0_30px_90px_rgba(14,30,37,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
        <CardHeader className="border-b border-slate-200/70 pb-5 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-sky-700 dark:text-sky-300">
            <Sparkles className="size-4" />
            Active session
          </div>
          <CardTitle className="text-2xl text-slate-950 dark:text-white">
            {session.user.name ?? "Welcome to Vocaify"}
          </CardTitle>
          <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            Signed in as {roleLabel}. Your workspace is ready.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 pt-6">
          <div className="rounded-[1.5rem] border border-sky-100 bg-sky-50/80 p-4 dark:border-sky-900/40 dark:bg-sky-950/20">
            <p className="text-sm font-medium text-slate-900 dark:text-white">
              {session.user.email ?? "Email unavailable"}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Use your dashboard to manage your content, roles, or lessons.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              className="h-12 rounded-2xl bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              onClick={() => {
                router.push(dashboardPath);
                router.refresh();
              }}
            >
              Open my workspace
              <ArrowRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              className="h-12 rounded-2xl border-slate-300 bg-white/70 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-900"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="size-4" />
              Sign out
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden rounded-[2rem] border-white/70 bg-white/85 shadow-[0_30px_90px_rgba(14,30,37,0.14)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75">
      <CardHeader className="border-b border-slate-200/70 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-sky-700 dark:text-sky-300">
          <Sparkles className="size-4" />
          Quick access
        </div>
        <CardTitle className="text-2xl text-slate-950 dark:text-white">
          Sign in or create your account
        </CardTitle>
        <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Credentials for speed, Google for one-click access.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-6">
        {message ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
            {message}
          </div>
        ) : null}
        {error || authErrorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
            {error || authErrorMessage}
          </div>
        ) : null}

        <Tabs defaultValue="login" className="gap-4">
          <TabsList className="grid h-auto w-full grid-cols-2 rounded-2xl bg-slate-100 p-1 dark:bg-slate-900">
            <TabsTrigger className="rounded-xl py-2.5" value="login">
              Sign in
            </TabsTrigger>
            <TabsTrigger className="rounded-xl py-2.5" value="register">
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-slate-950"
                  placeholder="toi@vocaify.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-slate-950"
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={loginLoading}
                className="h-12 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
              >
                {loginLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-name">Name</Label>
                <Input
                  id="register-name"
                  type="text"
                  value={registerName}
                  onChange={(event) => setRegisterName(event.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-slate-950"
                  placeholder="Your full name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  value={registerEmail}
                  onChange={(event) => setRegisterEmail(event.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-slate-950"
                  placeholder="toi@vocaify.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  value={registerPassword}
                  onChange={(event) => setRegisterPassword(event.target.value)}
                  className="h-11 rounded-2xl bg-white dark:bg-slate-950"
                  placeholder="At least 6 characters"
                  required
                  minLength={6}
                />
              </div>
              <Button
                type="submit"
                disabled={registerLoading}
                variant="outline"
                className="h-12 w-full rounded-2xl border-slate-300 bg-white/80 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-900"
              >
                {registerLoading ? "Creating..." : "Create my account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          or
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <Button
          variant="outline"
          className="h-12 w-full rounded-2xl border-slate-300 bg-white/80 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-900"
          onClick={() => signIn("google", { callbackUrl: "/" })}
        >
          Continue with Google
        </Button>
      </CardContent>
    </Card>
  );
}
