"use server";

import { requireAdminRole } from "@/lib/authorization";
import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function usersRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/admin/users?${searchParams.toString()}`);
}

async function createUserAction(formData: FormData) {
  await requireAdminRole();

  const name = formData.get("name")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
  const password = formData.get("password")?.toString() ?? "";
  const roleId = formData.get("roleId")?.toString().trim() ?? "";

  if (!name || !email || !password) {
    usersRedirect({ error: "missing_fields", form: "create" });
  }

  if (!roleId) {
    usersRedirect({ error: "missing_role", form: "create" });
  }

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!isValidEmail) {
    usersRedirect({ error: "invalid_email", form: "create" });
  }

  if (password.length < 8) {
    usersRedirect({ error: "weak_password", form: "create" });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    usersRedirect({ error: "duplicate_email", form: "create" });
  }

  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true },
  });

  if (!role) {
    usersRedirect({ error: "invalid_role", form: "create" });
  }

  const selectedRole = role!;

  try {
    const hashedPassword = await hashPassword(password);

    await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: {
          connect: {
            id: selectedRole.id,
          },
        },
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      usersRedirect({ error: "duplicate_email", form: "create" });
    }

    usersRedirect({ error: "unknown", form: "create" });
  }

  revalidatePath("/admin/users");
  usersRedirect({ status: "created", form: "create" });
}

async function deleteUserAction(userId: string) {
  await requireAdminRole();

  if (!userId) {
    usersRedirect({ error: "missing_user_id", form: "delete" });
  }

  try {
    await prisma.user.delete({
      where: { id: userId },
    });
  } catch {
    usersRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/admin/users");
  usersRedirect({ status: "deleted", form: "delete" });
}

async function updateUserAction(userId: string, formData: FormData) {
  await requireAdminRole();

  const name = formData.get("name")?.toString().trim() ?? "";
  const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
  const roleId = formData.get("roleId")?.toString().trim() ?? "";
  const verificationStatus =
    formData.get("verificationStatus")?.toString().trim().toLowerCase() ?? "";

  if (!userId || !name || !email || !roleId) {
    usersRedirect({
      error: "missing_fields",
      form: "update",
      userId,
    });
  }

  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (!isValidEmail) {
    usersRedirect({
      error: "invalid_email",
      form: "update",
      userId,
    });
  }

  const role = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true },
  });

  if (!role) {
    usersRedirect({
      error: "invalid_role",
      form: "update",
      userId,
    });
  }

  if (!["verified", "pending"].includes(verificationStatus)) {
    usersRedirect({
      error: "invalid_verification_status",
      form: "update",
      userId,
    });
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      emailVerified: true,
    },
  });

  if (!currentUser) {
    usersRedirect({
      error: "missing_user_id",
      form: "update",
      userId,
    });
  }

  const userToUpdate = currentUser!;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser && existingUser.id !== userId) {
    usersRedirect({
      error: "duplicate_email",
      form: "update",
      userId,
    });
  }

  const selectedRole = role!;

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        role: {
          connect: {
            id: selectedRole.id,
          },
        },
        emailVerified:
          verificationStatus === "verified"
            ? (userToUpdate.emailVerified ?? new Date())
            : null,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      usersRedirect({
        error: "duplicate_email",
        form: "update",
        userId,
      });
    }

    usersRedirect({ error: "update_failed", form: "update", userId });
  }

  revalidatePath("/admin/users");
  usersRedirect({ status: "updated", form: "update" });
}

export { createUserAction, deleteUserAction, updateUserAction };
