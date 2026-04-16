"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const HEARTBEAT_INTERVAL_MS = 60_000;
const MIN_REQUEST_GAP_MS = 15_000;

export function PresenceHeartbeat() {
  const pathname = usePathname();
  const { status } = useSession();
  const lastSentAtRef = useRef(0);
  const isSendingRef = useRef(false);

  useEffect(() => {
    if (status !== "authenticated") {
      return;
    }

    const sendPresence = async (force: boolean) => {
      const now = Date.now();

      if (isSendingRef.current) {
        return;
      }

      if (!force && now - lastSentAtRef.current < MIN_REQUEST_GAP_MS) {
        return;
      }

      isSendingRef.current = true;

      try {
        const response = await fetch("/api/presence", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ pathname }),
          keepalive: true,
        });

        if (response.ok) {
          lastSentAtRef.current = now;
        }
      } catch {
        return;
      } finally {
        isSendingRef.current = false;
      }
    };

    void sendPresence(true);

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void sendPresence(false);
      }
    }, HEARTBEAT_INTERVAL_MS);

    const handleFocus = () => {
      void sendPresence(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void sendPresence(false);
      }
    };

    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pathname, status]);

  return null;
}
