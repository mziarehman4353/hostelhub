import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { ensureMonthOpen } from "@/lib/monthlock";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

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
      await prisma.monthlyContribution.findUnique({
        where: {
          id,
        },
      });

    if (!contribution) {
      throw new Error("Contribution not found.");
    }

    // Prevent modifying contributions for a closed month
    await ensureMonthOpen(
      contribution.month,
      contribution.year
    );

    const updated =
      await prisma.monthlyContribution.update({
        where: {
          id,
        },
        data: {
          paid: true,
          paidAt: new Date(),
        },
      });

    return NextResponse.json(updated);
  } catch (error) {
    return apiError(error);
  }
}