"use server";

import { requireTeacherRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const VALID_DIFFICULTIES_NAME = ["Easy", "Medium", "Hard"] as const;

function categoriesRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/teacher/category?${searchParams.toString()}`);
}

async function requireSession() {
  try {
    await requireTeacherRole();
  } catch {
    categoriesRedirect({ error: "unauthorized" });
  }
}

function parseBoolean(value: FormDataEntryValue | null) {
  return value?.toString() === "true";
}

export async function createCategoryAction(formData: FormData) {
  await requireSession();

  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const color = formData.get("color")?.toString().trim() ?? "";
  const active = parseBoolean(formData.get("active"));

  if (!name) {
    categoriesRedirect({ error: "missing_name", form: "create" });
  }

  if (
    !VALID_DIFFICULTIES_NAME.includes(
      name as (typeof VALID_DIFFICULTIES_NAME)[number],
    )
  ) {
    categoriesRedirect({ error: "invalid_difficulty_name", form: "create" });
  }

  try {
    await prisma.category.create({
      data: {
        name: name as (typeof VALID_DIFFICULTIES_NAME)[number],
        description: description || null,
        color: color || null,
        active,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      categoriesRedirect({ error: "duplicate", form: "create" });
    }

    categoriesRedirect({ error: "create_failed", form: "create" });
  }

  revalidatePath("/teacher/category");
  revalidatePath("/teacher/lessons");
  categoriesRedirect({ status: "created", form: "create" });
}

export async function updateCategoryAction(
  categoryId: string,
  formData: FormData,
) {
  await requireSession();

  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const color = formData.get("color")?.toString().trim() ?? "";
  const active = parseBoolean(formData.get("active"));

  if (!categoryId) {
    categoriesRedirect({ error: "missing_category_id", form: "update" });
  }

  if (!name) {
    categoriesRedirect({
      error: "missing_name",
      form: "update",
      categoryId,
    });
  }

  if (
    !VALID_DIFFICULTIES_NAME.includes(
      name as (typeof VALID_DIFFICULTIES_NAME)[number],
    )
  ) {
    categoriesRedirect({
      error: "invalid_difficulty_name",
      form: "update",
      categoryId,
    });
  }

  const category = await prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });

  if (!category) {
    categoriesRedirect({
      error: "category_not_found",
      form: "update",
      categoryId,
    });
  }

  try {
    await prisma.category.update({
      where: { id: categoryId },
      data: {
        name,
        description: description || null,
        color: color || null,
        active,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      categoriesRedirect({ error: "duplicate", form: "update", categoryId });
    }

    categoriesRedirect({
      error: "update_failed",
      form: "update",
      categoryId,
    });
  }

  revalidatePath("/teacher/category");
  revalidatePath("/teacher/lessons");
  categoriesRedirect({ status: "updated", form: "update" });
}

export async function deleteCategoryAction(categoryId: string) {
  await requireSession();

  if (!categoryId) {
    categoriesRedirect({ error: "missing_category_id", form: "delete" });
  }

  try {
    await prisma.category.delete({ where: { id: categoryId } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      categoriesRedirect({ error: "in_use", form: "delete" });
    }

    categoriesRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/teacher/category");
  revalidatePath("/teacher/lessons");
  categoriesRedirect({ status: "deleted", form: "delete" });
}
