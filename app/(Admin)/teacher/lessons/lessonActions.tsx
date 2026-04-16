"use server";

import { requireTeacherRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const VALID_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
const VALID_STATUSES = ["Active", "Inactive", "Draft", "Archived"] as const;

function lessonsRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/teacher/lessons?${searchParams.toString()}`);
}

async function getCurrentTeacher() {
  try {
    const teacher = await requireTeacherRole();
    return { id: teacher.id };
  } catch {
    lessonsRedirect({ error: "unauthorized" });
    throw new Error("Unauthorized teacher access");
  }
}

function parsePositiveInt(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function parsePositiveFloat(value: string) {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

async function createLessonAction(formData: FormData) {
  const teacher = await getCurrentTeacher();

  const title = formData.get("title")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const content = formData.get("content")?.toString().trim() ?? "";
  const languageId = formData.get("languageId")?.toString().trim() ?? "";
  const categoryId = formData.get("categoryId")?.toString().trim() ?? "";
  const level = formData.get("level")?.toString().trim() ?? "";
  const duration = parsePositiveInt(
    formData.get("duration")?.toString().trim() ?? "",
  );
  const price = parsePositiveFloat(
    formData.get("price")?.toString().trim() ?? "",
  );
  const maxStudents = parsePositiveInt(
    formData.get("maxStudents")?.toString().trim() ?? "",
  );
  const prerequisites = formData.get("prerequisites")?.toString().trim() ?? "";
  const learningOutcomes =
    formData.get("learningOutcomes")?.toString().trim() ?? "";
  const materials = formData.get("materials")?.toString().trim() ?? "";
  const status = formData.get("status")?.toString().trim() ?? "";

  if (!title || !content || !languageId || !categoryId) {
    lessonsRedirect({ error: "missing_fields", form: "create" });
  }

  if (!VALID_LEVELS.includes(level as (typeof VALID_LEVELS)[number])) {
    lessonsRedirect({ error: "invalid_level", form: "create" });
  }

  if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    lessonsRedirect({ error: "invalid_status", form: "create" });
  }

  if (duration === null || price === null || maxStudents === null) {
    lessonsRedirect({ error: "invalid_numbers", form: "create" });
  }

  const lessonDuration = duration as number;
  const lessonPrice = price as number;
  const lessonMaxStudents = maxStudents as number;

  const [language, category] = await Promise.all([
    prisma.language.findUnique({
      where: { id: languageId },
      select: { id: true },
    }),
    prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    }),
  ]);

  if (!language) {
    lessonsRedirect({ error: "missing_language", form: "create" });
  }

  if (!category) {
    lessonsRedirect({ error: "missing_category", form: "create" });
  }

  try {
    await prisma.lesson.create({
      data: {
        teacherId: teacher.id,
        title,
        description: description || null,
        content,
        languageId,
        categoryId,
        level,
        duration: lessonDuration,
        price: lessonPrice,
        maxStudents: lessonMaxStudents,
        prerequisites: prerequisites || null,
        learningOutcomes: learningOutcomes || null,
        materials: materials || null,
        status,
      },
    });
  } catch {
    lessonsRedirect({ error: "create_failed", form: "create" });
  }

  revalidatePath("/teacher");
  revalidatePath("/teacher/lessons");
  lessonsRedirect({ status: "created", form: "create" });
}

async function updateLessonAction(lessonId: string, formData: FormData) {
  const teacher = await getCurrentTeacher();

  const title = formData.get("title")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const content = formData.get("content")?.toString().trim() ?? "";
  const languageId = formData.get("languageId")?.toString().trim() ?? "";
  const categoryId = formData.get("categoryId")?.toString().trim() ?? "";
  const level = formData.get("level")?.toString().trim() ?? "";
  const duration = parsePositiveInt(
    formData.get("duration")?.toString().trim() ?? "",
  );
  const price = parsePositiveFloat(
    formData.get("price")?.toString().trim() ?? "",
  );
  const maxStudents = parsePositiveInt(
    formData.get("maxStudents")?.toString().trim() ?? "",
  );
  const prerequisites = formData.get("prerequisites")?.toString().trim() ?? "";
  const learningOutcomes =
    formData.get("learningOutcomes")?.toString().trim() ?? "";
  const materials = formData.get("materials")?.toString().trim() ?? "";
  const status = formData.get("status")?.toString().trim() ?? "";

  if (!lessonId) {
    lessonsRedirect({ error: "missing_lesson_id", form: "update" });
  }

  if (!title || !content || !languageId || !categoryId) {
    lessonsRedirect({ error: "missing_fields", form: "update", lessonId });
  }

  if (!VALID_LEVELS.includes(level as (typeof VALID_LEVELS)[number])) {
    lessonsRedirect({ error: "invalid_level", form: "update", lessonId });
  }

  if (!VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])) {
    lessonsRedirect({ error: "invalid_status", form: "update", lessonId });
  }

  if (duration === null || price === null || maxStudents === null) {
    lessonsRedirect({ error: "invalid_numbers", form: "update", lessonId });
  }

  const lessonDuration = duration as number;
  const lessonPrice = price as number;
  const lessonMaxStudents = maxStudents as number;

  const [lesson, language, category] = await Promise.all([
    prisma.lesson.findFirst({
      where: { id: lessonId, teacherId: teacher.id },
      select: { id: true },
    }),
    prisma.language.findUnique({
      where: { id: languageId },
      select: { id: true },
    }),
    prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    }),
  ]);

  if (!lesson) {
    lessonsRedirect({ error: "lesson_not_found", form: "update", lessonId });
  }

  if (!language) {
    lessonsRedirect({ error: "missing_language", form: "update", lessonId });
  }

  if (!category) {
    lessonsRedirect({ error: "missing_category", form: "update", lessonId });
  }

  try {
    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title,
        description: description || null,
        content,
        languageId,
        categoryId,
        level,
        duration: lessonDuration,
        price: lessonPrice,
        maxStudents: lessonMaxStudents,
        prerequisites: prerequisites || null,
        learningOutcomes: learningOutcomes || null,
        materials: materials || null,
        status,
      },
    });
  } catch {
    lessonsRedirect({ error: "update_failed", form: "update", lessonId });
  }

  revalidatePath("/teacher");
  revalidatePath("/teacher/lessons");
  lessonsRedirect({ status: "updated", form: "update" });
}

async function deleteLessonAction(lessonId: string) {
  const teacher = await getCurrentTeacher();

  if (!lessonId) {
    lessonsRedirect({ error: "missing_lesson_id", form: "delete" });
  }

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, teacherId: teacher.id },
    select: { id: true },
  });

  if (!lesson) {
    lessonsRedirect({ error: "lesson_not_found", form: "delete" });
  }

  try {
    await prisma.lesson.delete({ where: { id: lessonId } });
  } catch {
    lessonsRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/teacher");
  revalidatePath("/teacher/lessons");
  lessonsRedirect({ status: "deleted", form: "delete" });
}

export { createLessonAction, deleteLessonAction, updateLessonAction };
