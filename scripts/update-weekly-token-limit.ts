import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const OLD_LIMIT = 10000;
  const NEW_LIMIT = 100000;

  // Only update users that are still on the old default limit
  const result = await prisma.user.updateMany({
    where: { weeklyTokenLimit: OLD_LIMIT },
    data: { weeklyTokenLimit: NEW_LIMIT },
  });

  console.log(
    `Updated weeklyTokenLimit from ${OLD_LIMIT} to ${NEW_LIMIT} for ${result.count} user(s).`
  );
}

main()
  .catch((error) => {
    console.error("Error updating weeklyTokenLimit:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

