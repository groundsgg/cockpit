import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { verifySession, getUser } from "@/lib/dal";
import { isAdmin } from "@/lib/access-control";

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { userIds } = body;

    if (!userIds || !Array.isArray(userIds)) {
      return NextResponse.json(
        { error: "User IDs array is required" },
        { status: 400 }
      );
    }

    if (userIds.length === 0) {
      return NextResponse.json({ accounts: {} });
    }

    // Get account information using Better Auth's database adapter
    const context = await auth.$context;
    const adapter = context.adapter;

    // Find all accounts and filter by userId in memory
    // This is safer as we don't know if the adapter supports "in" operator
    const allAccounts = await adapter.findMany({
      model: "account",
    });

    // Filter accounts for the given user IDs
    const userIdSet = new Set(userIds);
    const accounts = Array.isArray(allAccounts)
      ? allAccounts.filter(
          (account) =>
            account &&
            typeof account === "object" &&
            "userId" in account &&
            userIdSet.has(account.userId as string)
        )
      : [];

    // Create a mapping of userId -> providerId
    // If a user has multiple accounts, we'll use the first non-credential one,
    // otherwise the first one found
    const accountMap: Record<string, string> = {};

    if (Array.isArray(accounts)) {
      // Group accounts by userId
      const accountsByUser: Record<string, any[]> = {};
      for (const account of accounts) {
        if (account && typeof account === "object" && "userId" in account) {
          const userId = account.userId as string;
          if (!accountsByUser[userId]) {
            accountsByUser[userId] = [];
          }
          accountsByUser[userId].push(account);
        }
      }

      // For each user, prioritize non-credential providers
      for (const userId of userIds) {
        const userAccounts = accountsByUser[userId] || [];
        if (userAccounts.length > 0) {
          // Prefer non-credential provider, otherwise use first
          const nonCredentialAccount = userAccounts.find(
            (acc) => acc.providerId && acc.providerId !== "credential"
          );
          const account = nonCredentialAccount || userAccounts[0];
          if (account && "providerId" in account) {
            accountMap[userId] = account.providerId as string;
          }
        }
      }
    }

    return NextResponse.json({ accounts: accountMap });
  } catch (error) {
    console.error("Error fetching user accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch user accounts" },
      { status: 500 }
    );
  }
}
