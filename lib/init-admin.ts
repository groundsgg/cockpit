import "server-only";
import { createId } from "@paralleldrive/cuid2";
import { hashPassword } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";

/**
 * Initialize default admin user if no users exist
 * This function is idempotent and safe to run multiple times
 */
export async function initializeDefaultAdmin(): Promise<void> {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL;
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD;
  const adminName = process.env.DEFAULT_ADMIN_NAME || "Admin";

  if (!adminEmail || !adminPassword) {
    logger.warn(
      "DEFAULT_ADMIN_EMAIL or DEFAULT_ADMIN_PASSWORD not set, skipping admin initialization",
      {
        context: "initializeDefaultAdmin",
      }
    );
    return;
  }

  try {
    // Step 1: Check if admin user already exists
    const existingUser = await prisma.user.findUnique({
      where: {
        email: adminEmail,
      },
    });

    if (existingUser) {
      logger.info("Admin user already exists, skipping creation", {
        context: "initializeDefaultAdmin",
        email: adminEmail,
        userId: existingUser.id,
      });
      return;
    }

    // Step 2: Check if any users exist
    const userCount = await prisma.user.count();

    if (userCount > 0) {
      logger.info("Users already exist, skipping admin initialization", {
        context: "initializeDefaultAdmin",
        userCount,
      });
      return;
    }

    logger.info("No users found, creating default admin user", {
      context: "initializeDefaultAdmin",
      email: adminEmail,
    });

    // Step 3: Hash password using Better Auth's hashPassword function
    const hashedPassword = await hashPassword(adminPassword);

    // Step 4: Create user and account in a transaction
    await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          id: createId(),
          email: adminEmail,
          name: adminName,
          emailVerified: true,
          role: "admin",
        },
      });

      // Create account with password
      await tx.account.create({
        data: {
          id: createId(),
          accountId: adminEmail,
          providerId: "credential",
          userId: user.id,
          password: hashedPassword,
        },
      });

      logger.info("Default admin user created successfully", {
        context: "initializeDefaultAdmin",
        email: adminEmail,
        userId: user.id,
      });
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorName = error instanceof Error ? error.name : "UnknownError";

    // Check if user already exists (unique constraint violation)
    if (
      errorMessage.includes("unique") ||
      errorMessage.includes("duplicate") ||
      errorName.includes("UniqueConstraint")
    ) {
      logger.info("Admin user already exists (caught during creation)", {
        context: "initializeDefaultAdmin",
        email: adminEmail,
      });
      return;
    }

    logger.error("Failed to create default admin user", error, {
      context: "initializeDefaultAdmin",
      errorName,
      errorMessage,
    });
    // Don't throw - allow server to start even if admin initialization fails
  }
}
