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

  const expense =
    await prisma.expense.update({
      where: {
        id,
      },
      data: {
        reimbursementStatus: "PAID",
        reimbursedAt: new Date(),
      },
    });

  return NextResponse.json(expense);
 } catch (error) { return apiError(error); }
}
