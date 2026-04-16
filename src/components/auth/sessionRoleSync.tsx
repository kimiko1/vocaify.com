"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const MIN_SYNC_GAP_MS = 30_000;

type SessionRoleSyncProps = {
  requiredRole: "admin" | "teacher";
};

function normalizeRoleName(value: string | null | undefined) {
  return value?.trim().toLowerCase() ?? "";
}

export function SessionRoleSync({ requiredRole }: SessionRoleSyncProps) {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const hasSyncedOnMount = useRef(false);
  const lastSyncedAtRef = useRef(0);
  const isSyncingRef = useRef(false);

  const syncSession = async (force: boolean) => {
    const now = Date.now();

    if (isSyncingRef.current) {
      return;
    }

    if (!force && now - lastSyncedAtRef.current < MIN_SYNC_GAP_MS) {
      return;
    }

    isSyncingRef.current = true;

    try {
      await update();
      lastSyncedAtRef.current = now;
    } finally {
      isSyncingRef.current = false;
    }
  };

  useEffect(() => {
    if (hasSyncedOnMount.current) {
      return;
    }

    hasSyncedOnMount.current = true;
    void syncSession(true);
  }, [update]);

  useEffect(() => {
    const handleFocus = () => {
      void syncSession(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void syncSession(false);
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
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
