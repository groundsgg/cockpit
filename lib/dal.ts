import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { DEFAULT_BASE_URL } from "@/constants/app";

export const verifySession = cache(async () => {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");

    const baseURL =
      process.env.BETTER_AUTH_URL ||
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
      DEFAULT_BASE_URL;

    const request = new Request(baseURL, {
      headers: {
        cookie: cookieHeader,
      },
    });

    const session = await auth.api.getSession({
      headers: request.headers,
    });
    return session;
  } catch (error) {
    logger.error("Failed to verify session", error, {
      context: "verifySession",
    });
    return null;
  }
});

export const getUser = cache(async () => {
  try {
    const session = await verifySession();
    if (!session?.user) {
      return null;
    }
    return session.user;
  } catch (error) {
    logger.error("Failed to fetch user", error, {
      context: "getUser",
    });
    return null;
  }
});
