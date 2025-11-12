import { NextRequest } from "next/server";
import { type z } from "zod";
import { handleError, unauthorizedError, forbiddenError } from "./errors";
import { notFound } from "./http";
import { verifySession, getUser } from "@/lib/dal";
import { isAdmin } from "@/lib/access-control";
import { type Permission } from "@/lib/permissions";
import { getPermissionsForRole } from "@/lib/permissions-dal";

export type Ctx = {
  request: NextRequest;
};

export type Handler<TCtx extends Ctx = Ctx> = (ctx: TCtx) => Promise<Response>;
export type HandlerWrapper = (fn: Handler) => Handler;

export function createRoute(
  handlers: Partial<
    Record<"GET" | "POST" | "PUT" | "DELETE" | "PATCH", Handler>
  >
) {
  return async (request: NextRequest) => {
    try {
      const method = request.method as keyof typeof handlers;
      const handler = handlers[method];
      if (!handler) {
        return notFound();
      }
      return await handler({ request });
    } catch (err) {
      return handleError(err, "api-route");
    }
  };
}

export function withValidation<TBody>(
  schema: z.ZodTypeAny,
  fn: Handler<Ctx & { body: TBody }>
): Handler {
  return async ({ request }: Ctx) => {
    const json = await request.json();
    const body = schema.parse(json) as TBody;
    return fn({ request, body });
  };
}

export function withQuery<TQuery>(
  schema: z.ZodTypeAny,
  fn: Handler<Ctx & { query: TQuery }>
): Handler {
  return async ({ request }: Ctx) => {
    const params = Object.fromEntries(new URL(request.url).searchParams);
    const query = schema.parse(params) as TQuery;
    return fn({ request, query });
  };
}

export function requireSession(fn: Handler): Handler {
  return async (ctx: Ctx) => {
    const session = await verifySession();
    if (!session) {
      throw unauthorizedError();
    }
    return fn(ctx);
  };
}

export function requireAdmin(fn: Handler): Handler {
  return async (ctx: Ctx) => {
    const session = await verifySession();
    if (!session) {
      throw unauthorizedError();
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      throw forbiddenError();
    }
    return fn(ctx);
  };
}

export function requirePermission(required: Permission): HandlerWrapper {
  return (fn: Handler): Handler => {
    return async (ctx: Ctx) => {
      const session = await verifySession();
      if (!session) {
        throw unauthorizedError();
      }
      const user = await getUser();
      if (!user || !user.role) {
        throw unauthorizedError();
      }
      const userPermissions = await getPermissionsForRole(user.role);
      if (!userPermissions.includes(required)) {
        throw forbiddenError();
      }
      return fn(ctx);
    };
  };
}

export function requireAnyPermission(
  requiredPermissions: Permission[]
): HandlerWrapper {
  return (fn: Handler): Handler => {
    return async (ctx: Ctx) => {
      const session = await verifySession();
      if (!session) {
        throw unauthorizedError();
      }
      const user = await getUser();
      if (!user || !user.role) {
        throw unauthorizedError();
      }
      const userPermissions = await getPermissionsForRole(user.role);
      const hasAny = requiredPermissions.some((p) =>
        userPermissions.includes(p)
      );
      if (!hasAny) {
        throw forbiddenError();
      }
      return fn(ctx);
    };
  };
}
