import { z } from "zod";
import { createRoute, requireAdmin, withQuery } from "@/lib/api/handler";
import { ok } from "@/lib/api/http";
import { logger } from "@/lib/logger";
import { getPermissionsForRole } from "@/lib/permissions-dal";
import { normalizeRoleId } from "@/lib/rbac";

const QuerySchema = z.object({ role: z.string().min(1) });

export const GET = createRoute({
  GET: requireAdmin(
    withQuery<z.infer<typeof QuerySchema>>(QuerySchema, async ({ query }) => {
      try {
        const role = normalizeRoleId(query.role);
        const permissions = await getPermissionsForRole(role);
        return ok({ role, permissions });
      } catch (err) {
        logger.error("Error fetching role permissions", err, {
          context: "admin/permissions/roles/GET",
        });
        throw err;
      }
    })
  ),
});
