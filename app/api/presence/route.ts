import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

type PresencePayload = {
  pathname?: string;
};

function normalizePathname(value: unknown) {
  if (typeof value !== "string") {
    return null;
  }

  const pathname = value.trim();

  if (!pathname.startsWith("/")) {
    return null;
  }

  return pathname.slice(0, 200);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let pathname: string | null = null;

  try {
    const body = (await request.json()) as PresencePayload;
    pathname = normalizePathname(body.pathname);
  } catch {
    pathname = null;
  }

  await prisma.userPresence.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      lastSeenAt: new Date(),
      lastPath: pathname,
    },
    update: {
      lastSeenAt: new Date(),
      lastPath: pathname,
    },
  });

  return new NextResponse(null, { status: 204 });
}
