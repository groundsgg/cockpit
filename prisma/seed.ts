import { PrismaClient } from "@/prisma/generated/client/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Initializing default roles...");

  const defaultRoles = [
    {
      id: "admin",
      displayName: "Admin",
      badgeColor:
        "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    },
    {
      id: "user",
      displayName: "User",
      badgeColor:
        "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
    },
    {
      id: "guest",
      displayName: "Guest",
      badgeColor:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    },
  ];

  for (const role of defaultRoles) {
    try {
      const existing = await prisma.role.findUnique({
        where: { id: role.id },
      });

      if (!existing) {
        await prisma.role.create({
          data: role,
        });
        console.log(`Created role: ${role.id}`);
      } else {
        console.log(`Role ${role.id} already exists, skipping...`);
      }
    } catch (error) {
      console.error(`Error creating role ${role.id}:`, error);
    }
  }

  console.log("Default roles initialization complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
