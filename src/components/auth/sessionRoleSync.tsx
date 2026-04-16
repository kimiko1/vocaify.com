"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

type SessionRoleSyncProps = {
  requiredRole: "admin" | "teacher";
};

function normalizeRoleName(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

export function SessionRoleSync({ requiredRole }: SessionRoleSyncProps) {
  const { data: session, status, update } = useSession();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const hasSyncedOnMount = useRef(false);

  useEffect(() => {
    if (hasSyncedOnMount.current) {
      return;
    }

    hasSyncedOnMount.current = true;
    void update();
  }, [update]);

  useEffect(() => {
    void update();
  }, [pathname, searchParams, update]);

  useEffect(() => {
    const syncSession = () => {
      void update();
    };

    window.addEventListener("focus", syncSession);
    document.addEventListener("visibilitychange", syncSession);

    return () => {
      window.removeEventListener("focus", syncSession);
      document.removeEventListener("visibilitychange", syncSession);
    };
  }, [update]);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    const currentRole = normalizeRoleName(session?.user?.role);

    if (currentRole !== requiredRole) {
      router.replace(`/forbidden?required=${requiredRole}`);
    }
  }, [requiredRole, router, session?.user?.role, status]);

  return null;
}
