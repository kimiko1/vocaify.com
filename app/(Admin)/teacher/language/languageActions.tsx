"use server";

import { requireTeacherRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function languagesRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/teacher/language?${searchParams.toString()}`);
}

async function requireSession() {
  try {
    await requireTeacherRole();
  } catch {
    languagesRedirect({ error: "unauthorized" });
  }
}

function parseBoolean(value: FormDataEntryValue | null) {
  return value?.toString() === "true";
}

export async function createLanguageAction(formData: FormData) {
  await requireSession();

  const name = formData.get("name")?.toString().trim() ?? "";
  const code = formData.get("code")?.toString().trim().toUpperCase() ?? "";
  const flagSvg = formData.get("flagSvg")?.toString().trim() ?? "";
  const active = parseBoolean(formData.get("active"));

  if (!name || !code) {
    languagesRedirect({ error: "missing_fields", form: "create" });
  }

  try {
    await prisma.language.create({
      data: {
        name,
        code,
        flagSvg: flagSvg || null,
        active,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      languagesRedirect({ error: "duplicate", form: "create" });
    }

    languagesRedirect({ error: "create_failed", form: "create" });
  }

  revalidatePath("/teacher/language");
  revalidatePath("/teacher/lessons");
  languagesRedirect({ status: "created", form: "create" });
}

export async function updateLanguageAction(
  languageId: string,
  formData: FormData,
) {
  await requireSession();

  const name = formData.get("name")?.toString().trim() ?? "";
  const code = formData.get("code")?.toString().trim().toUpperCase() ?? "";
  const flagSvg = formData.get("flagSvg")?.toString().trim() ?? "";
  const active = parseBoolean(formData.get("active"));

  if (!languageId) {
    languagesRedirect({ error: "missing_language_id", form: "update" });
  }

  if (!name || !code) {
    languagesRedirect({ error: "missing_fields", form: "update", languageId });
  }

  const language = await prisma.language.findUnique({
    where: { id: languageId },
    select: { id: true },
  });

  if (!language) {
    languagesRedirect({
      error: "language_not_found",
      form: "update",
      languageId,
    });
  }

  try {
    await prisma.language.update({
      where: { id: languageId },
      data: {
        name,
        code,
        flagSvg: flagSvg || null,
        active,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      languagesRedirect({ error: "duplicate", form: "update", languageId });
    }

    languagesRedirect({ error: "update_failed", form: "update", languageId });
  }

  revalidatePath("/teacher/language");
  revalidatePath("/teacher/lessons");
  languagesRedirect({ status: "updated", form: "update" });
}

export async function deleteLanguageAction(languageId: string) {
  await requireSession();

  if (!languageId) {
    languagesRedirect({ error: "missing_language_id", form: "delete" });
  }

  try {
    await prisma.language.delete({ where: { id: languageId } });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      languagesRedirect({ error: "in_use", form: "delete" });
    }

    languagesRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/teacher/language");
  revalidatePath("/teacher/lessons");
  languagesRedirect({ status: "deleted", form: "delete" });
}
