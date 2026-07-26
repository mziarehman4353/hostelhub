import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await requireUser(["ADMIN", "TREASURER"]);

    const { id } = await context.params;

    await prisma.leaveRequest.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Leave deleted successfully.",
    });
  } catch (error) {
    return apiError(error);
  }
}