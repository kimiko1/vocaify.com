import { prisma } from "./src/lib/prisma.js";

async function test() {
  try {
    const count = await prisma.user.count();
    console.log(`Users: ${count}`);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await prisma.$disconnect();
  }
}

test();
