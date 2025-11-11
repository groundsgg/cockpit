import { NextRequest, NextResponse } from "next/server";
import { verifySession, getUser } from "@/lib/dal";
import { isAdmin } from "@/lib/access-control";
import {
  getAllPermissionsFromDb,
  getAllRolePermissions,
  assignPermissionToRole,
  removePermissionFromRole,
} from "@/lib/permissions-dal";
import { Permission, isValidPermission } from "@/lib/permissions";

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Try to initialize permissions if they don't exist
    try {
      const { initializePermissions } = await import("@/lib/permissions-dal");
      await initializePermissions();
    } catch (initError) {
      console.error("Error initializing permissions:", initError);
      // Continue even if initialization fails - might be migration issue
    }

    const permissions = await getAllPermissionsFromDb();
    const rolePermissions = await getAllRolePermissions();

    return NextResponse.json({
      permissions,
      rolePermissions,
    });
  } catch (error) {
    console.error("Error fetching permissions:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch permissions",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await request.json();
    const { role, permission } = body;
    if (!role || typeof role !== "string") {
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }
    if (!permission || !isValidPermission(permission)) {
      return NextResponse.json(
        { error: "Valid permission is required" },
        { status: 400 }
      );
    }
    const success = await assignPermissionToRole(
      role,
      permission as Permission
    );
    if (!success) {
      return NextResponse.json(
        { error: "Failed to assign permission" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error assigning permission:", error);
    return NextResponse.json(
      { error: "Failed to assign permission" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const user = await getUser();
    if (!isAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await request.json();
    const { role, permission } = body;
    if (!role || typeof role !== "string") {
      return NextResponse.json({ error: "Role is required" }, { status: 400 });
    }
    if (!permission || !isValidPermission(permission)) {
      return NextResponse.json(
        { error: "Valid permission is required" },
        { status: 400 }
      );
    }
    const success = await removePermissionFromRole(
      role,
      permission as Permission
    );
    if (!success) {
      return NextResponse.json(
        { error: "Failed to remove permission" },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing permission:", error);
    return NextResponse.json(
      { error: "Failed to remove permission" },
      { status: 500 }
    );
  }
}
