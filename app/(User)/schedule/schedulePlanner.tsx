"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressLabel } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { enUS } from "date-fns/locale";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Globe2,
  Layers3,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { ScheduleLessonOption } from "./types";

type SchedulePlannerProps = {
  userName: string;
  lessons: ScheduleLessonOption[];
};

type SelectableLanguage = {
  id: string;
  name: string;
  code: string;
  lessonCount: number;
};

type SelectableCategory = {
  id: string;
  name: string;
  color: string | null;
  lessonCount: number;
};

const TIME_SLOTS = [
  "08:00",
  "08:30",
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
];

function formatSelectedDate(value: Date | undefined) {
  if (!value) {
    return "No date selected";
  }

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "EUR",
  }).format(value);
}

function buildCategoryStyle(color: string | null | undefined) {
  if (!color) {
    return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200";
  }

  return "border-transparent text-slate-900 dark:text-white";
}

export default function SchedulePlanner({
  userName,
  lessons,
}: SchedulePlannerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [selectedLanguageId, setSelectedLanguageId] = useState<string | null>(
    null,
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const languages = useMemo<SelectableLanguage[]>(() => {
    const registry = new Map<string, SelectableLanguage>();

    for (const lesson of lessons) {
      const existing = registry.get(lesson.language.id);

      if (existing) {
        existing.lessonCount += 1;
        continue;
      }

      registry.set(lesson.language.id, {
        id: lesson.language.id,
        name: lesson.language.name,
        code: lesson.language.code,
        lessonCount: 1,
      });
    }

    return [...registry.values()];
  }, [lessons]);

  const categories = useMemo<SelectableCategory[]>(() => {
    if (!selectedLanguageId) {
      return [];
    }

    const registry = new Map<string, SelectableCategory>();

    for (const lesson of lessons) {
      if (lesson.language.id !== selectedLanguageId) {
        continue;
      }

      const existing = registry.get(lesson.category.id);

      if (existing) {
        existing.lessonCount += 1;
        continue;
      }

      registry.set(lesson.category.id, {
        id: lesson.category.id,
        name: lesson.category.name,
        color: lesson.category.color,
        lessonCount: 1,
      });
    }

    return [...registry.values()];
  }, [lessons, selectedLanguageId]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      if (selectedLanguageId && lesson.language.id !== selectedLanguageId) {
        return false;
      }

      if (selectedCategoryId && lesson.category.id !== selectedCategoryId) {
        return false;
      }

      return true;
    });
  }, [lessons, selectedCategoryId, selectedLanguageId]);

  const selectedLanguage = useMemo(
    () =>
      languages.find((language) => language.id === selectedLanguageId) ?? null,
    [languages, selectedLanguageId],
  );

  const selectedCategory = useMemo(
    () =>
      categories.find((category) => category.id === selectedCategoryId) ?? null,
    [categories, selectedCategoryId],
  );

  const selectedLesson = useMemo(
    () =>
      filteredLessons.find((lesson) => lesson.id === selectedLessonId) ?? null,
    [filteredLessons, selectedLessonId],
  );

  const canChooseLanguage = Boolean(selectedDate && selectedTime);
  const canChooseCategory = Boolean(canChooseLanguage && selectedLanguageId);
  const canChooseLesson = Boolean(canChooseCategory && selectedCategoryId);

  const completionValue = useMemo(() => {
    let completed = 0;

    if (selectedDate && selectedTime) {
      completed += 1;
    }

    if (selectedLanguageId) {
      completed += 1;
    }

    if (selectedCategoryId) {
      completed += 1;
    }

    if (selectedLessonId) {
      completed += 1;
    }

    return (completed / 4) * 100;
  }, [
    selectedCategoryId,
    selectedDate,
    selectedLanguageId,
    selectedLessonId,
    selectedTime,
  ]);

  useEffect(() => {
    setSelectedCategoryId(null);
    setSelectedLessonId(null);
  }, [selectedLanguageId]);

  useEffect(() => {
    setSelectedLessonId(null);
  }, [selectedCategoryId]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4faff_0%,#f9fbff_35%,#ffffff_100%)] px-4 py-8 text-slate-950 dark:bg-[linear-gradient(180deg,#020617_0%,#071126_35%,#020617_100%)] dark:text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/80 shadow-[0_24px_60px_rgba(15,23,42,0.08)] backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
          <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] lg:p-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-sky-700 dark:border-sky-900/40 dark:bg-sky-950/20 dark:text-sky-300">
                <Sparkles className="size-4" />
                Schedule builder
              </div>
              <h1 className="mt-5 text-4xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
                Plan your next lesson in 4 steps.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-300">
                Start with the date and time, then explore only the languages,
                categories, and lessons that match your selection.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <Card className="rounded-[1.5rem] border-sky-100 bg-sky-50/70 py-0 dark:border-sky-900/30 dark:bg-sky-950/20">
                  <CardContent className="p-5">
                    <CalendarDays className="size-5 text-sky-700 dark:text-sky-300" />
                    <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">
                      Date and time
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Step 1 of the flow
                    </p>
                  </CardContent>
                </Card>
                <Card className="rounded-[1.5rem] border-sky-100 bg-sky-50/70 py-0 dark:border-sky-900/30 dark:bg-sky-950/20">
                  <CardContent className="p-5">
                    <Globe2 className="size-5 text-sky-700 dark:text-sky-300" />
                    <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">
                      Language then category
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Dependent filters
                    </p>
                  </CardContent>
                </Card>
                <Card className="rounded-[1.5rem] border-sky-100 bg-sky-50/70 py-0 dark:border-sky-900/30 dark:bg-sky-950/20">
                  <CardContent className="p-5">
                    <BookOpen className="size-5 text-sky-700 dark:text-sky-300" />
                    <p className="mt-3 text-sm font-medium text-slate-950 dark:text-white">
                      Final lesson
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Ready-to-confirm selection
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <Card className="rounded-[1.75rem] border-slate-200/80 bg-slate-50/80 py-0 dark:border-slate-800 dark:bg-slate-900/60">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-slate-950 dark:text-white">
                  Hello {userName}
                </CardTitle>
                <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Your booking progress updates as you move through each step.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={completionValue}>
                  <ProgressLabel>Progress</ProgressLabel>
                  <span className="ml-auto text-sm text-muted-foreground tabular-nums">
                    {Math.round(completionValue)}%
                  </span>
                </Progress>
                <Separator />
                <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                  <div className="flex items-start justify-between gap-4">
                    <span>Date</span>
                    <span className="text-right font-medium text-slate-950 dark:text-white">
                      {formatSelectedDate(selectedDate)}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span>Time</span>
                    <span className="font-medium text-slate-950 dark:text-white">
                      {selectedTime ?? "Not selected"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span>Language</span>
                    <span className="font-medium text-slate-950 dark:text-white">
                      {selectedLanguage?.name ?? "None"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span>Category</span>
                    <span className="font-medium text-slate-950 dark:text-white">
                      {selectedCategory?.name ?? "None"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4">
                    <span>Lesson</span>
                    <span className="text-right font-medium text-slate-950 dark:text-white">
                      {selectedLesson?.title ?? "None"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,0.9fr)]">
          <div className="space-y-8">
            <Card className="rounded-[2rem] border-white/80 bg-white/85 py-0 shadow-[0_18px_48px_rgba(14,30,37,0.08)] backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                    <CalendarDays className="size-5" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl text-slate-950 dark:text-white">
                      Step 1. Choose the date and time
                    </CardTitle>
                    <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Start with a day, then choose a time slot to unlock the
                      next steps.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.9fr)]">
                <div className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={{
                      before: new Date(new Date().setHours(0, 0, 0, 0)),
                    }}
                    locale={enUS}
                    className="w-full"
                  />
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-slate-950 dark:text-white">
                      Available time slots
                    </p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Choose a preferred time to prepare the lesson.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {TIME_SLOTS.map((slot) => (
                      <Button
                        key={slot}
                        variant={selectedTime === slot ? "default" : "outline"}
                        className={cn(
                          "h-11 rounded-2xl",
                          selectedTime === slot
                            ? "bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                            : "border-slate-200 bg-white/80 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900",
                        )}
                        onClick={() => setSelectedTime(slot)}
                      >
                        <Clock3 className="size-4" />
                        {slot}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card
              className={cn(
                "rounded-[2rem] border-white/80 bg-white/85 py-0 shadow-[0_18px_48px_rgba(14,30,37,0.08)] backdrop-blur transition-opacity dark:border-white/10 dark:bg-slate-950/55",
                !canChooseLanguage && "opacity-55",
              )}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                    <Globe2 className="size-5" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl text-slate-950 dark:text-white">
                      Step 2. Choose a language
                    </CardTitle>
                    <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Available languages appear once the date and time have
                      been selected.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!canChooseLanguage ? (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                    Complete step 1 to display the available languages.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {languages.map((language) => (
                      <button
                        key={language.id}
                        type="button"
                        onClick={() => setSelectedLanguageId(language.id)}
                        className={cn(
                          "rounded-[1.5rem] border p-5 text-left transition",
                          selectedLanguageId === language.id
                            ? "border-slate-950 bg-slate-950 text-white shadow-lg dark:border-white dark:bg-white dark:text-slate-950"
                            : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:hover:bg-slate-900",
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <Badge
                            variant={
                              selectedLanguageId === language.id
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {language.code.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-current/70">
                            {language.lessonCount} lessons
                          </span>
                        </div>
                        <p className="mt-4 text-lg font-semibold">
                          {language.name}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card
              className={cn(
                "rounded-[2rem] border-white/80 bg-white/85 py-0 shadow-[0_18px_48px_rgba(14,30,37,0.08)] backdrop-blur transition-opacity dark:border-white/10 dark:bg-slate-950/55",
                !canChooseCategory && "opacity-55",
              )}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                    <Layers3 className="size-5" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl text-slate-950 dark:text-white">
                      Step 3. Choose a category
                    </CardTitle>
                    <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Categories are filtered automatically based on the
                      selected language.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!canChooseCategory ? (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                    Choose a language to display its available categories.
                  </div>
                ) : categories.length === 0 ? (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                    No category is available for this language.
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(category.id)}
                        className={cn(
                          "rounded-[1.5rem] border p-5 text-left transition hover:-translate-y-0.5",
                          buildCategoryStyle(category.color),
                          selectedCategoryId === category.id
                            ? "ring-2 ring-slate-950 dark:ring-white"
                            : "hover:bg-white dark:hover:bg-slate-900",
                        )}
                        style={
                          category.color
                            ? {
                                backgroundColor: `${category.color}1A`,
                                borderColor: `${category.color}55`,
                              }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold">
                            {category.name}
                          </span>
                          <Badge variant="outline">
                            {category.lessonCount}
                          </Badge>
                        </div>
                        <p className="mt-3 text-sm text-current/70">
                          Lessons available in this category.
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card
              className={cn(
                "rounded-[2rem] border-white/80 bg-white/85 py-0 shadow-[0_18px_48px_rgba(14,30,37,0.08)] backdrop-blur transition-opacity dark:border-white/10 dark:bg-slate-950/55",
                !canChooseLesson && "opacity-55",
              )}
            >
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex size-11 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300">
                    <BookOpen className="size-5" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl text-slate-950 dark:text-white">
                      Step 4. Choose the lesson
                    </CardTitle>
                    <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Here are the lessons that match the chosen date, language,
                      and category.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {!canChooseLesson ? (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                    Choose a category first to display the available lessons.
                  </div>
                ) : filteredLessons.length === 0 ? (
                  <div className="rounded-[1.5rem] border border-dashed border-slate-300 bg-slate-50 px-5 py-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300">
                    No lesson matches your current filters.
                  </div>
                ) : (
                  <div className="grid gap-4 xl:grid-cols-2">
                    {filteredLessons.map((lesson) => (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        className={cn(
                          "rounded-[1.75rem] border p-5 text-left transition",
                          selectedLessonId === lesson.id
                            ? "border-slate-950 bg-slate-950 text-white shadow-lg dark:border-white dark:bg-white dark:text-slate-950"
                            : "border-slate-200 bg-slate-50 hover:-translate-y-0.5 hover:bg-white dark:border-slate-800 dark:bg-slate-900/70 dark:hover:bg-slate-900",
                        )}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              selectedLessonId === lesson.id
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {lesson.level}
                          </Badge>
                          <Badge
                            variant={
                              selectedLessonId === lesson.id
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {lesson.duration} min
                          </Badge>
                          <Badge
                            variant={
                              selectedLessonId === lesson.id
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {formatCurrency(lesson.price)}
                          </Badge>
                        </div>
                        <h3 className="mt-4 text-xl font-semibold">
                          {lesson.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-7 text-current/75">
                          {lesson.description ??
                            "No description is available for this lesson."}
                        </p>
                        <div className="mt-4 flex items-center gap-2 text-sm text-current/75">
                          <UserRound className="size-4" />
                          {lesson.teacher.name ?? "Teacher Vocaify"}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8 xl:sticky xl:top-8 xl:self-start">
            <Card className="rounded-[2rem] border-white/80 bg-white/85 py-0 shadow-[0_18px_48px_rgba(14,30,37,0.08)] backdrop-blur dark:border-white/10 dark:bg-slate-950/55">
              <CardHeader>
                <CardTitle className="text-2xl text-slate-950 dark:text-white">
                  Summary
                </CardTitle>
                <CardDescription className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                  A clear overview of everything you have selected so far.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Date
                      </p>
                      <p className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                        {formatSelectedDate(selectedDate)}
                      </p>
                    </div>
                    {selectedDate ? (
                      <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400" />
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Time: {selectedTime ?? "to be selected"}
                  </p>
                </div>

                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Language
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                    {selectedLanguage?.name ?? "Not selected"}
                  </p>
                  {selectedLanguage ? (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Code {selectedLanguage.code.toUpperCase()}
                    </p>
                  ) : null}
                </div>

                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Category
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                    {selectedCategory?.name ?? "Not selected"}
                  </p>
                </div>

                <div className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/70">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Lesson
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950 dark:text-white">
                    {selectedLesson?.title ?? "Not selected"}
                  </p>
                  {selectedLesson ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge variant="outline">{selectedLesson.level}</Badge>
                      <Badge variant="outline">
                        {selectedLesson.duration} min
                      </Badge>
                      <Badge variant="outline">
                        {formatCurrency(selectedLesson.price)}
                      </Badge>
                    </div>
                  ) : null}
                </div>

                <Button
                  disabled={!selectedLesson || !selectedDate || !selectedTime}
                  className="h-12 w-full rounded-2xl bg-slate-950 text-white hover:bg-slate-800 disabled:bg-slate-300 disabled:text-slate-600 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
                >
                  Finish later
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
