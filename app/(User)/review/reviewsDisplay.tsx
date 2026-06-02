import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge, badgeVariants } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { prisma } from "@/lib/prisma";
import { Star } from "lucide-react";

type ReviewDisplay = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  user: {
    name: string | null;
    email: string | null;
    image: string | null;
  };
  lesson: {
    title: string;
  };
};

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "Review";
  const parts = source.split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "R"
  );
}

function getReviewAuthor(review: ReviewDisplay) {
  return review.user.name?.trim() || review.user.email?.trim() || "Anonymous";
}

function renderStars(rating: number) {
  return Array.from({ length: 5 }, (_, index) => index < rating);
}

export default async function ReviewsDisplay() {
  const reviews = await prisma.reviews.findMany({
    where: { status: "active" },
    orderBy: [{ createdAt: "desc" }],
    take: 9,
    select: {
      id: true,
      rating: true,
      comment: true,
      createdAt: true,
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
  });

  const typedReviews = reviews as ReviewDisplay[];

  return (
    <section id="Reviews" className="w-full py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-600 dark:text-sky-400">
              Reviews
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
              What learners say about their lessons
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400 sm:text-base">
              A few recent reviews from the community, displayed in a smooth
              carousel.
            </p>
          </div>
        </div>

        {typedReviews.length === 0 ? (
          <Card className="border-slate-200 bg-white/80 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
            <CardHeader>
              <CardTitle>No reviews yet</CardTitle>
              <CardDescription>
                Reviews will appear here once learners start rating lessons.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <Carousel
            className="relative"
            opts={{
              align: "start",
              loop: true,
            }}
          >
            <CarouselContent className="-ml-4">
              {typedReviews.map((review) => {
                const author = getReviewAuthor(review);
                const initials = getInitials(
                  review.user.name,
                  review.user.email,
                );

                return (
                  <CarouselItem
                    key={review.id}
                    className="pl-4 md:basis-1/2 lg:basis-1/3"
                  >
                    <Card className="h-full border-slate-200 bg-white/85 shadow-[0_10px_35px_rgba(15,23,42,0.08)] backdrop-blur transition-transform duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(15,23,42,0.12)] dark:border-slate-800 dark:bg-slate-950/80">
                      <CardHeader className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <Avatar
                              size="lg"
                              className="ring-1 ring-slate-200 dark:ring-slate-800"
                            >
                              <AvatarImage
                                src={review.user.image || undefined}
                                alt={author}
                              />
                              <AvatarFallback className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-100">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <CardTitle className="text-base text-slate-950 dark:text-white">
                                {author}
                              </CardTitle>
                              <CardDescription className="text-xs text-slate-500 dark:text-slate-400">
                                {review.lesson.title}
                              </CardDescription>
                            </div>
                          </div>
                          <Badge className="rounded-full bg-sky-500 px-3 text-white hover:bg-sky-500">
                            <Star className="mr-1 size-3.5 fill-current" />
                            {review.rating}/5
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        <div className="flex items-center gap-1 text-amber-400">
                          {renderStars(review.rating).map((filled, index) => (
                            <Star
                              key={index}
                              className={
                                filled
                                  ? "size-4 fill-current"
                                  : "size-4 text-slate-300 dark:text-slate-700"
                              }
                            />
                          ))}
                        </div>

                        <p className="min-h-[5rem] text-sm leading-6 text-slate-600 dark:text-slate-300">
                          {review.comment?.trim() ||
                            "This learner left no comment."}
                        </p>
                      </CardContent>

                      <CardFooter className="flex items-center justify-between border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-slate-900/40">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            },
                          )}
                        </span>
                        <span className={badgeVariants({ variant: "outline" })}>
                          Active
                        </span>
                      </CardFooter>
                    </Card>
                  </CarouselItem>
                );
              })}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )}
      </div>
    </section>
  );
}
