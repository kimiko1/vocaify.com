"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { CreateReviewFormProps } from "@/types/reviews";
import { ShieldPlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { createReviewAction } from "./reviewsActions";

function SubmitActions() {
  const { pending } = useFormStatus();

  return (
    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white/95 pt-4 pb-1 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Your user is set automatically. Choose a lesson, rating, and optional
        comment.
      </p>
      <div className="flex items-center justify-end gap-3">
        <DialogClose
          disabled={pending}
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Cancel
        </DialogClose>
        <Button
          type="submit"
          disabled={pending}
          className="rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:pointer-events-none disabled:opacity-80 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300"
        >
          {pending ? (
            <>
              <Spinner className="size-4" />
              Creating...
            </>
          ) : (
            "Create review"
          )}
        </Button>
      </div>
    </div>
  );
}

export function CreateReviewForm({
  status,
  shouldOpenOnLoad = false,
  currentUserEmail,
  lessons,
}: CreateReviewFormProps) {
  const [open, setOpen] = useState(shouldOpenOnLoad);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (status === "created") {
      formRef.current?.reset();
      setOpen(false);
      return;
    }

    if (shouldOpenOnLoad) {
      setOpen(true);
    }
  }, [shouldOpenOnLoad, status]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-slate-200 dark:text-slate-950 dark:hover:bg-slate-300">
        <ShieldPlusIcon className="size-4" />
        Add review
      </DialogTrigger>

      <DialogContent className="flex max-h-[calc(100vh-2rem)] max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 sm:max-h-[90vh]">
        <div className="relative shrink-0 overflow-hidden border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(15,23,42,0.08),_transparent_55%),linear-gradient(135deg,_rgba(248,250,252,1),_rgba(241,245,249,0.9))] px-6 py-6 dark:border-slate-800 dark:bg-[radial-gradient(circle_at_top_left,_rgba(148,163,184,0.14),_transparent_55%),linear-gradient(135deg,_rgba(2,6,23,1),_rgba(15,23,42,0.96))] sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-500 backdrop-blur dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300">
            Admin
          </div>
          <DialogHeader className="mt-4 space-y-2">
            <DialogTitle className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
              Create a new review
            </DialogTitle>
            <DialogDescription className="max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-400">
              Create a lesson review with your current account, choose an
              existing lesson, add a rating between 1 and 5, an optional
              comment, and a status.
            </DialogDescription>
          </DialogHeader>
        </div>

        <form
          ref={formRef}
          action={createReviewAction}
          className="flex-1 overflow-y-auto px-6 py-6 sm:px-8"
        >
          <fieldset className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="create-review-user-email">User email</Label>
                <Input
                  id="create-review-user-email"
                  type="email"
                  value={currentUserEmail}
                  disabled
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="create-review-lesson-id">Lesson</Label>
                <NativeSelect
                  id="create-review-lesson-id"
                  name="lessonId"
                  required
                  defaultValue=""
                  className="w-full"
                >
                  <NativeSelectOption value="" disabled>
                    Select a lesson
                  </NativeSelectOption>
                  {lessons.map((lesson) => (
                    <NativeSelectOption key={lesson.id} value={lesson.id}>
                      {lesson.title}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-review-rating">Rating</Label>
                <Input
                  id="create-review-rating"
                  name="rating"
                  type="number"
                  min={1}
                  max={5}
                  step={1}
                  required
                  placeholder="Ex: 5"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-review-comment">Comment</Label>
                <Input
                  id="create-review-comment"
                  name="comment"
                  type="text"
                  placeholder="Optional comment about the lesson"
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 px-4 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="create-review-status">Status</Label>
                <NativeSelect
                  id="create-review-status"
                  name="status"
                  defaultValue="pending"
                  className="w-full"
                >
                  <NativeSelectOption value="active">Active</NativeSelectOption>
                  <NativeSelectOption value="pending">
                    Pending
                  </NativeSelectOption>
                </NativeSelect>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              A user can submit only one review per lesson. Duplicate
              user/lesson pairs are blocked.
            </div>

            <SubmitActions />
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  );
}
