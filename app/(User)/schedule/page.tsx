import { requireAuthenticatedUser } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import SchedulePlanner from "./schedulePlanner";

export default async function SchedulePage() {
  const user = await requireAuthenticatedUser();

  const lessons = await prisma.lesson.findMany({
    where: {
      status: "Active",
      language: {
        is: {
          active: true,
        },
      },
      category: {
        is: {
          active: true,
        },
      },
    },
    select: {
      id: true,
      title: true,
      description: true,
      level: true,
      duration: true,
      price: true,
      maxStudents: true,
      language: {
        select: {
          id: true,
          name: true,
          code: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
          color: true,
        },
      },
      teacher: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  const normalizedLessons = lessons
    .map((lesson) => ({
      ...lesson,
      price: Number(lesson.price),
    }))
    .sort((left, right) => {
      const languageCompare = left.language.name.localeCompare(
        right.language.name,
        "fr",
      );

      if (languageCompare !== 0) {
        return languageCompare;
      }

      const categoryCompare = left.category.name.localeCompare(
        right.category.name,
        "fr",
      );

      if (categoryCompare !== 0) {
        return categoryCompare;
      }

      return left.title.localeCompare(right.title, "fr");
    });

  return (
    <SchedulePlanner
      lessons={normalizedLessons}
      userName={user.name ?? user.email}
    />
  );
}
