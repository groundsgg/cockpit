import { createRoute, requireSession } from "@/lib/api/handler";
import { ok } from "@/lib/api/http";
import { getUser } from "@/lib/dal";
import { getUserPermissions } from "@/lib/access-control";
import { logger } from "@/lib/logger";

export const GET = createRoute({
  GET: requireSession(async () => {
    try {
      const user = await getUser();
      if (!user) {
        // requireSession ensures session exists; still guard if user missing
        return ok({ permissions: [] });
      }
      const permissions = await getUserPermissions(user);
      return ok({ permissions });
    } catch (err) {
      logger.error("Error fetching user permissions", err, {
        context: "user/permissions/GET",
      });
      throw err;
    }
  }),
});
