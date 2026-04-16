"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type LanguagesFeedbackToastProps = {
  successMessage?: string | null;
  errorMessage?: string | null;
  feedbackKey?: string;
};

export function LanguagesFeedbackToast({
  successMessage,
  errorMessage,
  feedbackKey,
}: LanguagesFeedbackToastProps) {
  useEffect(() => {
    if (successMessage) {
      toast.success(successMessage, { id: feedbackKey });
      return;
    }

    if (errorMessage) {
      toast.error(errorMessage, { id: feedbackKey });
    }
  }, [errorMessage, feedbackKey, successMessage]);

  return null;
}
