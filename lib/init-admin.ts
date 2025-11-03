import "server-only";
import { auth, hashPassword } from "@/lib/auth";
import { logger } from "@/lib/logger";

/**
 * Initialize default admin user if no users exist
 * This function is idempotent and safe to run multiple times
 *
 * Uses Better Auth's internal adapter as recommended by the Better Auth team:
 * https://github.com/better-auth/better-auth/issues/3323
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
    // Access Better Auth's adapter via $context
    // $context provides access to the adapter and other internal APIs
    const context = await auth.$context;
    const adapter = context.adapter;

    // Step 1: Check if admin user already exists
    const existingUser = await adapter.findOne({
      model: "user",
      where: [
        {
          field: "email",
          value: adminEmail,
        },
      ],
    });

    if (
      existingUser &&
      typeof existingUser === "object" &&
      existingUser !== null &&
      "id" in existingUser
    ) {
      logger.info("Admin user already exists, skipping creation", {
        context: "initializeDefaultAdmin",
        email: adminEmail,
        userId: (existingUser as { id: string }).id,
      });
      return;
    }

    // Step 2: Check if any users exist
    const allUsers = await adapter.findMany({
      model: "user",
      limit: 1,
    });

    if (allUsers && allUsers.length > 0) {
      logger.info("Users already exist, skipping admin initialization", {
        context: "initializeDefaultAdmin",
        userCount: allUsers.length,
      });
      return;
    }

    logger.info("No users found, creating default admin user", {
      context: "initializeDefaultAdmin",
      email: adminEmail,
    });

    // Step 3: Hash password using Better Auth's hashPassword function
    const hashedPassword = await hashPassword(adminPassword);

    // Step 4: Create user using adapter
    const user = await adapter.create({
      model: "user",
      data: {
        email: adminEmail,
        name: adminName,
        emailVerified: true,
        approved: true,
      },
    });

    // Step 5: Create account with password using adapter
    const now = new Date();
    await adapter.create({
      model: "account",
      data: {
        accountId: adminEmail,
        providerId: "credential",
        userId: user.id,
        password: hashedPassword,
        createdAt: now,
        updatedAt: now,
      },
    });

    // Step 6: Update user role to admin (if role column exists - added by admin plugin migration)
    try {
      await adapter.update({
        model: "user",
        where: [
          {
            field: "id",
            value: user.id,
          },
        ],
        update: {
          role: "admin",
        },
      });
    } catch (roleError) {
      logger.warn(
        "Could not set admin role (admin plugin migration may not have run yet)",
        {
          context: "initializeDefaultAdmin",
          error: roleError,
          userId: user.id,
          note: "You can add this user ID to adminUserIds in your admin plugin config",
        }
      );
    }

    logger.info(
      "Default admin user created successfully using internal adapter",
      {
        context: "initializeDefaultAdmin",
        email: adminEmail,
        userId: user.id,
        note: "All future user creation will use Better Auth admin API",
      }
    );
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
