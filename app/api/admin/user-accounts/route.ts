import { NextRequest, NextResponse } from "next/server";
import { verifySession, getUser } from "@/lib/dal";
import { isAdmin } from "@/lib/access-control";
import { prisma } from "@/lib/prisma";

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

    // Get account information using Prisma
    const accounts = await prisma.account.findMany({
      where: {
        userId: {
          in: userIds,
        },
      },
    });

    // Get OIDC provider ID from environment
    const oidcProviderId = process.env.OIDC_PROVIDER_ID;

    // Helper function to determine authMethod from providerId
    const getAuthMethod = (
      providerId: string
    ): "local" | "oidc" | undefined => {
      if (providerId === "credential") {
        return "local";
      } else if (oidcProviderId && providerId === oidcProviderId) {
        return "oidc";
      }
      return undefined;
    };

    // Create a mapping of userId -> { providerId, authMethod }
    // If a user has multiple accounts, we'll use the first non-credential one,
    // otherwise the first one found
    const accountMap: Record<
      string,
      {
        providerId: string;
        authMethod: "local" | "oidc" | undefined;
      }
    > = {};

    // Group accounts by userId
    const accountsByUser: Record<string, typeof accounts> = {};
    for (const account of accounts) {
      const userId = account.userId;
      if (!accountsByUser[userId]) {
        accountsByUser[userId] = [];
      }
      accountsByUser[userId].push(account);
    }

    // For each user, prioritize non-credential providers
    for (const userId of userIds) {
      const userAccounts = accountsByUser[userId] || [];
      if (userAccounts.length > 0) {
        // Prefer non-credential provider, otherwise use first
        const nonCredentialAccount = userAccounts.find(
          (acc) => acc.providerId !== "credential"
        );
        const account = nonCredentialAccount || userAccounts[0];
        accountMap[userId] = {
          providerId: account.providerId,
          authMethod: getAuthMethod(account.providerId),
        };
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
