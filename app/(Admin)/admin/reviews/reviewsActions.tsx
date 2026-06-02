"use server";

import { requireAdminRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function reviewsRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/admin/reviews?${searchParams.toString()}`);
}

function normalizeStatus(rawStatus: string) {
  return rawStatus.trim().toLowerCase();
}

function isValidRating(rating: number) {
  return Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

async function createReviewAction(formData: FormData) {
  const sessionUser = await requireAdminRole();

  const userId = sessionUser.id;
  const lessonId = formData.get("lessonId")?.toString().trim() ?? "";
  const rating = parseInt(formData.get("rating")?.toString() ?? "0");
  const comment = formData.get("comment")?.toString().trim() ?? "";
  const status = normalizeStatus(formData.get("status")?.toString() ?? "");

  if (!userId || !lessonId) {
    reviewsRedirect({ error: "missing_fields", form: "create" });
  }

  if (!isValidRating(rating)) {
    reviewsRedirect({ error: "invalid_rating", form: "create" });
  }

  if (!["active", "pending"].includes(status)) {
    reviewsRedirect({ error: "invalid_status", form: "create" });
  }

  try {
    await prisma.reviews.create({
      data: {
        userId,
        lessonId,
        rating,
        comment: comment || null,
        status,
      },
    });
  } catch (error) {
    console.error("Failed to create review", error);

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      reviewsRedirect({ error: "duplicate_review", form: "create" });
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      reviewsRedirect({ error: "invalid_lesson", form: "create" });
    }

    reviewsRedirect({ error: "unknown", form: "create" });
  }

  revalidatePath("/admin/reviews");
  reviewsRedirect({ status: "created", form: "create" });
}

async function deleteReviewAction(reviewId: string) {
  await requireAdminRole();

  if (!reviewId) {
    reviewsRedirect({ error: "missing_review_id", form: "delete" });
  }

  try {
    await prisma.reviews.delete({
      where: { id: reviewId },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      reviewsRedirect({ error: "review_not_found", form: "delete" });
    }

    reviewsRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/admin/reviews");
  reviewsRedirect({ status: "deleted", form: "delete" });
}

async function updateReviewAction(reviewId: string, formData: FormData) {
  await requireAdminRole();

  const rating = parseInt(formData.get("rating")?.toString() ?? "0");
  const comment = formData.get("comment")?.toString().trim() ?? "";
  const status = normalizeStatus(formData.get("status")?.toString() ?? "");

  if (!reviewId) {
    reviewsRedirect({ error: "missing_review_id", form: "update" });
  }

  if (!isValidRating(rating)) {
    reviewsRedirect({ error: "invalid_rating", form: "update", reviewId });
  }

  if (!["active", "pending"].includes(status)) {
    reviewsRedirect({ error: "invalid_status", form: "update", reviewId });
  }

  const currentReview = await prisma.reviews.findUnique({
    where: { id: reviewId },
    select: { id: true },
  });

  if (!currentReview) {
    reviewsRedirect({ error: "missing_review_id", form: "update", reviewId });
  }

  try {
    await prisma.reviews.update({
      where: { id: reviewId },
      data: {
        rating,
        comment: comment || null,
        status,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      reviewsRedirect({ error: "review_not_found", form: "update", reviewId });
    }

    reviewsRedirect({ error: "update_failed", form: "update", reviewId });
  }

  revalidatePath("/admin/reviews");
  reviewsRedirect({ status: "updated", form: "update" });
}

export { createReviewAction, deleteReviewAction, updateReviewAction };
