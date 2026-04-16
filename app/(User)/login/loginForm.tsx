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
import { ArrowRight, BookOpen, LogIn } from "lucide-react";
import { getSession, signIn } from "next-auth/react";
import Link from "next/link";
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

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const authError = searchParams.get("error");
  const authErrorMessage =
    authError === "OAuthAccountNotLinked"
      ? "An account already exists with this email. Use the previously linked sign-in method or reconnect Google for this account."
      : authError
        ? "Sign-in failed. Please try again."
        : "";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      return;
    }

    const refreshedSession = await getSession();
    const dashboardPath = resolveDashboardPath(refreshedSession?.user?.role);

    setLoading(false);
    router.push(dashboardPath);
    router.refresh();
  };

  return (
    <Card className="overflow-hidden rounded-[2.25rem] border-white/80 bg-white/85 py-0 shadow-[0_28px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
      <CardHeader className="border-b border-slate-200/70 px-7 py-7 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#0f172a,#0284c7)] text-white shadow-lg shadow-sky-500/20">
            <BookOpen className="size-5" />
          </div>
          <div>
            <CardTitle className="text-2xl text-slate-950 dark:text-white">
              Sign in
            </CardTitle>
            <CardDescription className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Get back into your Vocaify workspace in seconds.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 px-7 py-7">
        {error || authErrorMessage ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
            {error || authErrorMessage}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-11 rounded-2xl bg-white dark:bg-slate-950"
              placeholder="toi@vocaify.com"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-11 rounded-2xl bg-white dark:bg-slate-950"
              placeholder="••••••••"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
          >
            <LogIn className="size-4" />
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          or
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <Button
          variant="outline"
          className="h-12 w-full rounded-2xl border-slate-300 bg-white/80 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-900"
          onClick={() => signIn("google")}
        >
          Continue with Google
        </Button>

        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
          Not on the homepage yet?
          <Link
            href="/"
            className="ml-2 inline-flex items-center font-medium text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200"
          >
            Back to home
            <ArrowRight className="ml-1 size-4" />
          </Link>
        </div>

        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
          Don&apos;t have an account yet?
          <Link
            href="/register"
            className="ml-2 inline-flex items-center font-medium text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-200"
          >
            Create an account
            <ArrowRight className="ml-1 size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
