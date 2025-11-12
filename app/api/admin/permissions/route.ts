import { z } from "zod";
import { createRoute, withValidation, requireAdmin } from "@/lib/api/handler";
import { ok } from "@/lib/api/http";
import { logger } from "@/lib/logger";
import {
  getAllPermissionsFromDb,
  getAllRolePermissions,
  assignPermissionToRole,
  removePermissionFromRole,
} from "@/lib/permissions-dal";
import { Permission, isValidPermission } from "@/lib/permissions";

export const GET = createRoute({
  GET: requireAdmin(async () => {
    try {
      const { initializePermissions } = await import("@/lib/permissions-dal");
      await initializePermissions();
    } catch (initError) {
      logger.error("Error initializing permissions", initError, {
        context: "admin/permissions/GET:init",
      });
    }
    const permissions = await getAllPermissionsFromDb();
    const rolePermissions = await getAllRolePermissions();
    return ok({ permissions, rolePermissions });
  }),
});

const PermissionBodySchema = z.object({
  role: z.string().min(1),
  permission: z
    .string()
    .refine(
      (p: string) => isValidPermission(p as Permission),
      "Valid permission is required"
    ),
});

export const POST = createRoute({
  POST: requireAdmin(
    withValidation<z.infer<typeof PermissionBodySchema>>(
      PermissionBodySchema,
      async ({ body }) => {
        const success = await assignPermissionToRole(
          body.role,
          body.permission as Permission
        );
        if (!success) {
          throw new Error("Failed to assign permission");
        }
        return ok({ success: true });
      }
    )
  ),
});

export const DELETE = createRoute({
  DELETE: requireAdmin(
    withValidation<z.infer<typeof PermissionBodySchema>>(
      PermissionBodySchema,
      async ({ body }) => {
        const success = await removePermissionFromRole(
          body.role,
          body.permission as Permission
        );
        if (!success) {
          throw new Error("Failed to remove permission");
        }
        return ok({ success: true });
      }
    )
  ),
});
