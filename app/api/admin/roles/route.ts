import { NextRequest } from "next/server";
import { z } from "zod";
import { createRoute, withValidation, requireAdmin } from "@/lib/api/handler";
import { ok } from "@/lib/api/http";
import { badRequestError, notFoundError } from "@/lib/api/errors";
import {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  type Role,
} from "@/lib/roles-dal";

/**
 * Serialize Role object to JSON-compatible format
 * Converts Date objects to ISO strings
 */
function serializeRole(role: Role | null): {
  id: string;
  displayName: string | null;
  badgeColor: string;
  createdAt: string;
  updatedAt: string;
} | null {
  if (!role) {
    return null;
  }
  return {
    id: role.id,
    displayName: role.displayName,
    badgeColor: role.badgeColor,
    createdAt: role.createdAt.toISOString(),
    updatedAt: role.updatedAt.toISOString(),
  };
}

export const GET = createRoute({
  GET: requireAdmin(async () => {
    const roles = await getAllRoles();
    const serializedRoles = roles
      .map(serializeRole)
      .filter((role): role is NonNullable<typeof role> => role !== null);
    return ok({ roles: serializedRoles });
  }),
});

const RoleBodySchema = z.object({
  id: z
    .string()
    .min(1)
    .transform((v: string) => v.toLowerCase())
    .refine((v: string) => /^[a-z0-9-]+$/.test(v), {
      message:
        "Role ID must contain only lowercase letters, numbers, and hyphens",
    }),
  displayName: z.string().nullable().optional(),
  badgeColor: z.string().nullable().optional(),
});

export const POST = createRoute({
  POST: requireAdmin(
    withValidation<z.infer<typeof RoleBodySchema>>(
      RoleBodySchema,
      async ({ body }) => {
        const existingRole = await getRoleById(body.id);
        if (existingRole) {
          throw badRequestError("Role already exists");
        }
        const role = await createRole(
          body.id,
          body.displayName ?? undefined,
          body.badgeColor ?? undefined
        );
        return ok({ role: serializeRole(role) }, 201);
      }
    )
  ),
});

export const PUT = createRoute({
  PUT: requireAdmin(
    withValidation<z.infer<typeof RoleBodySchema>>(
      RoleBodySchema,
      async ({ body }) => {
        const existingRole = await getRoleById(body.id);
        if (!existingRole) {
          throw notFoundError("Role not found");
        }
        const role = await updateRole(
          body.id,
          body.displayName ?? undefined,
          body.badgeColor ?? undefined
        );
        return ok({ role: serializeRole(role) });
      }
    )
  ),
});

export const DELETE = createRoute({
  DELETE: requireAdmin(async ({ request }: { request: NextRequest }) => {
    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");
    const id = z
      .string()
      .min(1)
      .transform((v: string) => v.toLowerCase())
      .refine((v: string) => /^[a-z0-9-]+$/.test(v), {
        message:
          "Role ID must contain only lowercase letters, numbers, and hyphens",
      })
      .parse(idParam);

    const existingRole = await getRoleById(id);
    if (!existingRole) {
      throw notFoundError("Role not found");
    }

    const success = await deleteRole(id);
    if (!success) {
      throw badRequestError(
        "Cannot delete role: role is in use by users or has permissions assigned"
      );
    }
    return ok({ success: true });
  }),
});
