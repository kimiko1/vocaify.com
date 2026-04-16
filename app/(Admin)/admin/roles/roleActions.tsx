"use server";

import { requireAdminRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function rolesRedirect(params: Record<string, string | undefined>) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      searchParams.set(key, value);
    }
  });

  redirect(`/admin/roles?${searchParams.toString()}`);
}

function normalizeStatus(rawStatus: string) {
  return rawStatus.trim().toLowerCase();
}

async function createRoleAction(formData: FormData) {
  await requireAdminRole();

  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const status = normalizeStatus(formData.get("status")?.toString() ?? "");

  if (!name) {
    rolesRedirect({ error: "missing_fields", form: "create" });
  }

  if (!["active", "pending"].includes(status)) {
    rolesRedirect({ error: "invalid_status", form: "create" });
  }

  const existingRole = await prisma.role.findUnique({
    where: { name },
    select: { id: true },
  });

  if (existingRole) {
    rolesRedirect({ error: "duplicate_role", form: "create" });
  }

  try {
    await prisma.role.create({
      data: {
        name,
        description: description || null,
        status,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      rolesRedirect({ error: "duplicate_role", form: "create" });
    }

    rolesRedirect({ error: "unknown", form: "create" });
  }

  revalidatePath("/admin/roles");
  rolesRedirect({ status: "created", form: "create" });
}

async function deleteRoleAction(roleId: string) {
  await requireAdminRole();

  if (!roleId) {
    rolesRedirect({ error: "missing_role_id", form: "delete" });
  }

  try {
    await prisma.role.delete({
      where: { id: roleId },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      rolesRedirect({ error: "role_in_use", form: "delete" });
    }

    rolesRedirect({ error: "delete_failed", form: "delete" });
  }

  revalidatePath("/admin/roles");
  rolesRedirect({ status: "deleted", form: "delete" });
}

async function updateRoleAction(roleId: string, formData: FormData) {
  await requireAdminRole();

  const name = formData.get("name")?.toString().trim() ?? "";
  const description = formData.get("description")?.toString().trim() ?? "";
  const status = normalizeStatus(formData.get("status")?.toString() ?? "");

  if (!roleId) {
    rolesRedirect({ error: "missing_role_id", form: "update" });
  }

  if (!name) {
    rolesRedirect({ error: "missing_fields", form: "update", roleId });
  }

  if (!["active", "pending"].includes(status)) {
    rolesRedirect({ error: "invalid_status", form: "update", roleId });
  }

  const currentRole = await prisma.role.findUnique({
    where: { id: roleId },
    select: { id: true },
  });

  if (!currentRole) {
    rolesRedirect({ error: "missing_role_id", form: "update", roleId });
  }

  const existingRole = await prisma.role.findUnique({
    where: { name },
    select: { id: true },
  });

  if (existingRole && existingRole.id !== roleId) {
    rolesRedirect({ error: "duplicate_role", form: "update", roleId });
  }

  try {
    await prisma.role.update({
      where: { id: roleId },
      data: {
        name,
        description: description || null,
        status,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      rolesRedirect({ error: "duplicate_role", form: "update", roleId });
    }

    rolesRedirect({ error: "update_failed", form: "update", roleId });
  }

  revalidatePath("/admin/roles");
  rolesRedirect({ status: "updated", form: "update" });
}

export { createRoleAction, deleteRoleAction, updateRoleAction };
