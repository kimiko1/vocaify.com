import { hashPassword } from "@/lib/password";
import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

const DEFAULT_USER_ROLE_NAME = "User";
const DEFAULT_USER_ROLE_DESCRIPTION =
  "Role assigned automatically to newly created accounts.";

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "A user with this email already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: {
          connectOrCreate: {
            where: {
              name: DEFAULT_USER_ROLE_NAME,
            },
            create: {
              name: DEFAULT_USER_ROLE_NAME,
              description: DEFAULT_USER_ROLE_DESCRIPTION,
              status: "active",
            },
          },
        },
      },
      include: {
        role: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });

    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json(
      { message: "User created successfully", user: userWithoutPassword },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error while creating user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
