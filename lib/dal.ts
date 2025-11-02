import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";

export const verifySession = cache(async () => {
  try {
    const cookieStore = await cookies();
    const allCookies = cookieStore.getAll();
    const cookieHeader = allCookies
      .map((cookie) => `${cookie.name}=${cookie.value}`)
      .join("; ");

    const request = new Request("http://localhost:3000", {
      headers: {
        cookie: cookieHeader,
      },
    });

    const session = await auth.api.getSession({
      headers: request.headers,
    });
    return session;
  } catch (error) {
    console.log("Failed to verify session");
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
    console.log("Failed to fetch user");
    return null;
  }
});
