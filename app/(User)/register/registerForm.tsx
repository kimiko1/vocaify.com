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
import { ArrowRight, BookOpen, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error ?? "Unable to create the account.");
        return;
      }

      setSuccess("Account created successfully. You can now sign in.");
      setName("");
      setEmail("");
      setPassword("");
    } catch {
      setError("Network error while creating the account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden rounded-[2.25rem] border-white/80 bg-white/85 py-0 shadow-[0_28px_80px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
      <CardHeader className="border-b border-slate-200/70 px-7 py-7 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#7c2d12,#f97316)] text-white shadow-lg shadow-orange-500/20">
            <BookOpen className="size-5" />
          </div>
          <div>
            <CardTitle className="text-2xl text-slate-950 dark:text-white">
              Create an account
            </CardTitle>
            <CardDescription className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Enter your details to open your Vocaify access.
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5 px-7 py-7">
        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/20 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300">
            {success}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="h-11 rounded-2xl bg-white dark:bg-slate-950"
              placeholder="Your name"
              required
            />
          </div>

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
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="h-12 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
          >
            <UserPlus className="size-4" />
            {loading ? "Creating..." : "Create my account"}
          </Button>
        </form>

        <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50/90 p-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
          Already have an account?
          <Link
            href="/login"
            className="ml-2 inline-flex items-center font-medium text-orange-700 hover:text-orange-900 dark:text-orange-300 dark:hover:text-orange-200"
          >
            Go to login
            <ArrowRight className="ml-1 size-4" />
          </Link>
        </div>

        {success ? (
          <Button
            variant="outline"
            className="h-12 w-full rounded-2xl border-slate-300 bg-white/80 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:hover:bg-slate-900"
            onClick={() => router.push("/login")}
          >
            Open the login page
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}
