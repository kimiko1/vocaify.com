"use client";

import { ReviewsFeedbackToastProps } from "@/types/reviews";
import { useEffect } from "react";
import { toast } from "sonner";

export function ReviewsFeedbackToast({
  successMessage,
  errorMessage,
  feedbackKey,
}: ReviewsFeedbackToastProps) {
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
