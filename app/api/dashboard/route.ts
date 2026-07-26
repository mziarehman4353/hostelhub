import { apiError, selectedMonth } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { previousMonth } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    await requireUser();

    const { month, year } = selectedMonth(request);

    const where = {
      month,
      year,
    };

    const prev = previousMonth(month, year);

    const [
      activeMembers,
      expected,
      collected,
      expenses,
      pending,
      paidExpenses,
      previousSummary,
    ] = await Promise.all([
      prisma.user.count({
        where: {
          isActive: true,
        },
      }),

      prisma.monthlyContribution.aggregate({
        _sum: {
          amount: true,
        },
        where,
      }),

      prisma.monthlyContribution.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...where,
          paid: true,
        },
      }),

      prisma.expense.aggregate({
        _sum: {
          amount: true,
        },
        where,
      }),

      prisma.expense.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...where,
          reimbursementStatus: "PENDING",
        },
      }),

      prisma.expense.aggregate({
        _sum: {
          amount: true,
        },
        where: {
          ...where,
          reimbursementStatus: "PAID",
        },
      }),

      prisma.monthlySummary.findUnique({
        where: {
          month_year: {
            month: prev.month,
            year: prev.year,
          },
        },
      }),
    ]);

    const openingBalance = previousSummary?.closingBalance ?? 0;

    const expectedTotal = expected._sum.amount ?? 0;
    const collectedTotal = collected._sum.amount ?? 0;
    const expenseTotal = expenses._sum.amount ?? 0;
    const pendingTotal = pending._sum.amount ?? 0;
    const paidExpenseTotal = paidExpenses._sum.amount ?? 0;

    return NextResponse.json({
      month,
      year,

      activeMembers,

      openingBalance,

      expectedTotal,

      collectedTotal,

      outstanding:
        expectedTotal - collectedTotal,

      expenseTotal,

      pendingTotal,

      cashBalance:
        openingBalance +
        collectedTotal -
        paidExpenseTotal,

      committedBalance:
        openingBalance +
        collectedTotal -
        expenseTotal,
    });
  } catch (error) {
    return apiError(error);
  }
}