import { NextRequest, NextResponse } from "next/server";
import { verifySession, getUser } from "@/lib/dal";
import { isAdmin } from "@/lib/access-control";
import { getPermissionsForRole } from "@/lib/permissions-dal";

export async function GET(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role");
    if (!role) {
      return NextResponse.json(
        { error: "Role parameter is required" },
        { status: 400 }
      );
    }
    const permissions = await getPermissionsForRole(role);
    return NextResponse.json({ role, permissions });
  } catch (error) {
    console.error("Error fetching role permissions:", error);
    return NextResponse.json(
      { error: "Failed to fetch role permissions" },
      { status: 500 }
    );
  }
}
