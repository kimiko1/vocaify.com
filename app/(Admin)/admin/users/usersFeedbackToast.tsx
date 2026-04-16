"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type UsersFeedbackToastProps = {
  successMessage?: string | null;
  errorMessage?: string | null;
  feedbackKey?: string;
};

export function UsersFeedbackToast({
  successMessage,
  errorMessage,
  feedbackKey,
}: UsersFeedbackToastProps) {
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
