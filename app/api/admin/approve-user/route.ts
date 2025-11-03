import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { verifySession } from "@/lib/dal";

export async function POST(request: NextRequest) {
  try {
    const session = await verifySession();
    if (!session || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }

    // Update user approval status using Better Auth's database adapter
    const context = await auth.$context;
    const adapter = context.adapter;

    await adapter.update({
      model: "user",
      where: [
        {
          field: "id",
          value: userId,
        },
      ],
      update: {
        approved: true,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error approving user:", error);
    return NextResponse.json(
      { error: "Failed to approve user" },
      { status: 500 }
    );
  }
}
