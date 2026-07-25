import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function POST(request: Request) {
 try { await requireUser(["ADMIN", "TREASURER"]); const { month, year } = await request.json(); if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)) throw new Error("Invalid month."); const where = { month, year }; const [previous, collected, expenses] = await Promise.all([prisma.monthlySummary.findFirst({ where: { OR: [{ month: month - 1, year }, { month: 12, year: year - 1 }] } }), prisma.monthlyContribution.aggregate({ _sum: { amount: true }, where: { ...where, paid: true } }), prisma.expense.aggregate({ _sum: { amount: true }, where })]); const openingBalance = previous?.closingBalance ?? 0; const collectedTotal = collected._sum.amount ?? 0; const expenseTotal = expenses._sum.amount ?? 0; return NextResponse.json(await prisma.monthlySummary.upsert({ where: { month_year: where }, create: { ...where, openingBalance, collected: collectedTotal, expenses: expenseTotal, closingBalance: openingBalance + collectedTotal - expenseTotal, isClosed: true }, update: { openingBalance, collected: collectedTotal, expenses: expenseTotal, closingBalance: openingBalance + collectedTotal - expenseTotal, isClosed: true } })); }
 catch (error) { return apiError(error); }
}
