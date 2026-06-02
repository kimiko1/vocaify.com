import { Button } from "@/components/ui/button";
import { requireAdminRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { ReviewsPageProps } from "@/types/reviews";
import { CreateReviewForm } from "./createReviewForm";
import { EditReviewForm } from "./editReviewForm";
import { deleteReviewAction } from "./reviewsActions";
import { ReviewsFeedbackToast } from "./reviewsFeedbackToast";

const successMessages: Record<string, string> = {
  created: "The review was created successfully.",
  deleted: "The review was deleted successfully.",
  updated: "The review was updated successfully.",
};

const errorMessages: Record<string, string> = {
  missing_fields: "User and lesson are required.",
  invalid_rating: "The rating must be between 1 and 5.",
  invalid_status: "The selected status is invalid.",
  invalid_lesson: "The selected lesson does not exist anymore.",
  duplicate_review: "This user already has a review for this lesson.",
  missing_review_id: "Unable to find the review to edit or delete.",
  review_not_found: "This review no longer exists.",
  delete_failed: "Deleting the review failed. Please try again.",
  update_failed: "Updating the review failed. Please try again.",
  unknown: "Creating the review failed. Please try again.",
};

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const currentUser = await requireAdminRole();

  const lessons = await prisma.lesson.findMany({
    orderBy: [{ title: "asc" }],
    select: {
      id: true,
      title: true,
    },
  });

  const reviewsModel = (
    prisma as unknown as {
      reviews?: {
        findMany: typeof prisma.reviews.findMany;
      };
    }
  ).reviews;

  const reviews: Array<{
    id: string;
    userId: string;
    lessonId: string;
    rating: number;
    comment: string | null;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    user: {
      name: string | null;
      email: string | null;
      image: string | null;
    };
    lesson: {
      title: string;
    };
  }> = reviewsModel
    ? await reviewsModel.findMany({
        orderBy: [{ createdAt: "desc" }],
        select: {
          id: true,
          userId: true,
          lessonId: true,
          rating: true,
          comment: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: {
              name: true,
              email: true,
              image: true,
            },
          },
          lesson: {
            select: {
              title: true,
            },
          },
        },
      })
    : [];

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            reviews.reduce((sum, review) => sum + review.rating, 0) /
            totalReviews
          ).toFixed(1),
        )
      : 0;
  const uniqueUsers = new Set(reviews.map((review) => review.userId)).size;
  const uniqueLessons = new Set(reviews.map((review) => review.lessonId)).size;

  const successMessage = searchParams?.status
    ? successMessages[searchParams.status]
    : null;
  const errorMessage = searchParams?.error
    ? errorMessages[searchParams.error]
    : null;

  const actionForm = searchParams?.form;
  const createStatus =
    actionForm === "create" ? searchParams?.status : undefined;
  const actionReviewId = searchParams?.reviewId;
  const feedbackKey = [
    searchParams?.status,
    searchParams?.error,
    actionForm,
    actionReviewId,
  ]
    .filter(Boolean)
    .join(":");

  return (
    <div className="space-y-8">
      <ReviewsFeedbackToast
        successMessage={successMessage}
        errorMessage={errorMessage}
        feedbackKey={feedbackKey}
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Review management
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-white">
              Review list
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Create and manage lesson reviews submitted by users.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <CreateReviewForm
              status={createStatus}
              shouldOpenOnLoad={
                actionForm === "create" && Boolean(errorMessage)
              }
              currentUserEmail={currentUser.email}
              lessons={lessons}
            />
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="grid gap-3 sm:grid-cols-4 sm:items-center">
          <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Total
            </p>
            <p className="mt-2 text-2xl font-semibold">{totalReviews}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Avg rating
            </p>
            <p className="mt-2 text-2xl font-semibold">{averageRating}/5</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Users
            </p>
            <p className="mt-2 text-2xl font-semibold">{uniqueUsers}</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4 text-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
              Lessons
            </p>
            <p className="mt-2 text-2xl font-semibold">{uniqueLessons}</p>
          </div>
        </div>
      </section>

      {reviews.length === 0 ? (
        <section className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            No reviews
          </p>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            No reviews found
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            No lesson review exists in your database yet.
          </p>
        </section>
      ) : (
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
          <table className="min-w-full border-separate border-spacing-0 text-sm">
            <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 text-left font-medium">User</th>
                <th className="px-6 py-4 text-left font-medium">Lesson</th>
                <th className="px-6 py-4 text-left font-medium">Rating</th>
                <th className="px-6 py-4 text-left font-medium">Comment</th>
                <th className="px-6 py-4 text-left font-medium">Status</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((review) => (
                <tr
                  key={review.id}
                  className="border-t border-slate-200 dark:border-slate-800"
                >
                  <td className="px-6 py-5 font-medium text-slate-900 dark:text-white">
                    {review.user.name?.trim() ||
                      review.user.email?.trim() ||
                      review.userId}
                  </td>
                  <td className="px-6 py-5 text-slate-700 dark:text-slate-200">
                    {review.lesson.title}
                  </td>
                  <td className="px-6 py-5">
                    <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                      {review.rating}/5
                    </span>
                  </td>
                  <td className="max-w-xs px-6 py-5 text-slate-700 dark:text-slate-200">
                    <span className="line-clamp-2">
                      {review.comment?.trim() || "No comment"}
                    </span>
                  </td>
                  <td className="max-w-xs px-6 py-5 text-slate-700 dark:text-slate-200">
                    <span className="line-clamp-2">
                      {review.status?.trim() || "No status"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-wrap gap-2">
                      <EditReviewForm
                        review={review}
                        shouldOpenOnLoad={
                          actionForm === "update" &&
                          actionReviewId === review.id &&
                          Boolean(errorMessage)
                        }
                      />
                      <form action={deleteReviewAction.bind(null, review.id)}>
                        <Button
                          type="submit"
                          className="rounded-full border border-slate-200 bg-transparent px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Delete
                        </Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
