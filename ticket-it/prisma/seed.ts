import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg(
    new Pool({
      connectionString: process.env.DATABASE_URL,
    })
  ),
});

async function main() {
  await prisma.user.createMany({
    skipDuplicates: true,
    data: [
      { name: "User One", email: "user@test.com", role: "USER" },
      { name: "Engineer One", email: "engineer@test.com", role: "ENGINEER" },
    ],
  });

  console.log("✅ Seeded users");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
