"use client";

import { RolesFeedbackToastProps } from "@/types/roles";
import { useEffect } from "react";
import { toast } from "sonner";

export function RolesFeedbackToast({
  successMessage,
  errorMessage,
  feedbackKey,
}: RolesFeedbackToastProps) {
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage, {
        id: feedbackKey,
      });
      return;
    }

    if (errorMessage) {
      toast.error(errorMessage, {
        id: feedbackKey,
      });
    }
  }, [errorMessage, feedbackKey, successMessage]);

  return null;
}
