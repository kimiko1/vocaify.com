export type Review = {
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
};

export type ReviewsPageProps = {
  searchParams?: {
    status?: string;
    error?: string;
    form?: string;
    reviewId?: string;
  };
};

export type EditReviewFormProps = {
  review: Review;
  shouldOpenOnLoad?: boolean;
};

export type CreateReviewFormProps = {
  status?: string;
  shouldOpenOnLoad?: boolean;
  currentUserEmail: string;
  lessons: Array<{
    id: string;
    title: string;
  }>;
};

export type ReviewsFeedbackToastProps = {
  successMessage?: string | null;
  errorMessage?: string | null;
  feedbackKey?: string;
};
