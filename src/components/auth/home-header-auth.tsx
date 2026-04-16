"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { LogOut } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

function getUserInitials(
  name: string | null | undefined,
  email: string | null | undefined,
) {
  const source = name?.trim() || email?.trim() || "User";
  const parts = source.split(/\s+/).filter(Boolean).slice(0, 2);

  if (parts.length === 0) {
    return "U";
  }

  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

export function HomeHeaderAuth() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="h-11 w-11 animate-pulse rounded-full bg-slate-200/80 dark:bg-slate-800/80" />
    );
  }

  if (status !== "authenticated" || !session?.user) {
    return (
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "rounded-full bg-slate-950 px-5 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200",
        )}
      >
        Sign in
      </Link>
    );
  }

  const initials = getUserInitials(session.user.name, session.user.email);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open user menu"
        className="inline-flex items-center rounded-full outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-slate-500"
      >
        <Avatar
          size="lg"
          className="border border-white/70 bg-white/80 shadow-[0_12px_30px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-900"
        >
          <AvatarImage
            src={session.user.image ?? undefined}
            alt={session.user.name ?? session.user.email ?? "User avatar"}
          />
          <AvatarFallback className="bg-slate-100 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={10}
        className="w-64 min-w-64 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-950/95"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-3 py-2">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-slate-950 dark:text-white">
                {session.user.name ?? "Vocaify account"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {session.user.email ?? "Email unavailable"}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="mx-1" />
          <DropdownMenuItem
            variant="destructive"
            className="rounded-xl px-3 py-2"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="size-4" />
            Sign out
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
