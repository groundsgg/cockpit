import { NextRequest } from "next/server";
import { z } from "zod";
import { createRoute, withQuery } from "@/lib/api/handler";
import { ok } from "@/lib/api/http";
import { getRoleBadgeProps } from "@/lib/roles-dal";
import { normalizeRoleId } from "@/lib/rbac";
import { logger } from "@/lib/logger";

const QuerySchema = z.object({ roleId: z.string().optional() });

export const GET = createRoute({
  GET: withQuery<z.infer<typeof QuerySchema>>(
    QuerySchema,
    async ({ query }) => {
      try {
        const roleIdNormalized = query.roleId
          ? normalizeRoleId(query.roleId)
          : null;
        const badgeProps = await getRoleBadgeProps(roleIdNormalized);
        // this endpoint is effectively cacheable (no auth); hint cache
        const response = ok(badgeProps);
        response.headers.set(
          "Cache-Control",
          "public, max-age=300, stale-while-revalidate=60"
        );
        return response;
      } catch (err) {
        logger.error("Error fetching role badge props", err, {
          context: "roles/badge/GET",
        });
        // return safe default
        return ok({
          colorClasses:
            "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200",
          displayName: "User",
        });
      }
    }
  ),
});
