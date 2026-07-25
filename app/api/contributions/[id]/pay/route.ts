import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: {
    params: Promise<{ id: string }>;
  }
) {
  try {
  await requireUser(["ADMIN", "TREASURER"]);
  const { id } = await context.params;

  const contribution =
    await prisma.monthlyContribution.update({
      where: {
        id,
      },
      data: {
        paid: true,
        paidAt: new Date(),
      },
    });

  return NextResponse.json(contribution);
  } catch (error) { return apiError(error); }
}
