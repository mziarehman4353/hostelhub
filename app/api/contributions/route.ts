import { apiError, selectedMonth } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET(request: Request) {
  try { await requireUser(); const { month, year } = selectedMonth(request); return NextResponse.json(await prisma.monthlyContribution.findMany({ where: { month, year }, include: { user: { select: { id: true, name: true, email: true } } }, orderBy: { user: { name: "asc" } } })); }
  catch (error) { return apiError(error); }
}
