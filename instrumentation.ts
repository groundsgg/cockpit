export async function register() {
  // Only run in Node.js runtime, not Edge runtime
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  try {
    // Dynamic import to avoid loading Node.js modules in Edge runtime
    const { initializeDefaultAdmin } = await import("@/lib/init-admin");
    const { initializePermissions, initializeAdminPermissions } = await import(
      "@/lib/permissions-dal"
    );
    const { logger } = await import("@/lib/logger");

    await initializeDefaultAdmin();
    await initializePermissions();
    await initializeAdminPermissions();
  } catch (error) {
    // Use console.error as fallback since logger might not be available
    const { logger } = await import("@/lib/logger").catch(() => ({
      logger: {
        error: (
          message: string,
          err?: unknown,
          context?: Record<string, unknown>
        ) => {
          console.error(JSON.stringify({ message, error: err, ...context }));
        },
      },
    }));

    logger.error("Failed to initialize during startup", error, {
      context: "instrumentation",
    });
    // Don't throw - allow server to start even if initialization fails
  }
}
