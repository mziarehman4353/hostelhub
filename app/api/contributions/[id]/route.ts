import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function PATCH(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await requireUser(["ADMIN", "TREASURER"]);

    const { id } = await context.params;

    const body = await request.json();

    const updated =
      await prisma.monthlyContribution.update({
        where: {
          id,
        },
        data: {
          amount: Number(body.amount),
          note: body.note || null,
          paid: Boolean(body.paid),
          paidAt:
            body.paid
              ? new Date()
              : null,
        },
      });

    return NextResponse.json(updated);

  } catch (error) {
    return apiError(error);
  }
}


export async function DELETE(
  request: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
    await requireUser(["ADMIN"]);

    const { id } = await context.params;

    await prisma.monthlyContribution.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Contribution deleted.",
    });

  } catch (error) {
    return apiError(error);
  }
}