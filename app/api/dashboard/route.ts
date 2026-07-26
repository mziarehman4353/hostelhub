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
      summary,
      outstandingMembers,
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

      prisma.monthlySummary.findUnique({
        where: {
          month_year: {
            month,
            year,
          },
        },
      }),

      prisma.monthlyContribution.findMany({
        where: {
          month,
          year,
          paid: false,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          user: {
            name: "asc",
          },
        },
      }),
    ]);

    const openingBalance =
      previousSummary?.closingBalance ?? 0;

    const expectedTotal =
      expected._sum.amount ?? 0;

    const collectedTotal =
      collected._sum.amount ?? 0;

    const expenseTotal =
      expenses._sum.amount ?? 0;

    const pendingTotal =
      pending._sum.amount ?? 0;

    const paidExpenseTotal =
      paidExpenses._sum.amount ?? 0;

    const outstanding =
      expectedTotal - collectedTotal;

    const cashBalance =
      openingBalance +
      collectedTotal -
      paidExpenseTotal;

    const committedBalance =
      openingBalance +
      collectedTotal -
      expenseTotal;

    return NextResponse.json({
      month,
      year,

      activeMembers,

      openingBalance,

      expectedTotal,

      collectedTotal,

      outstanding,

      expenseTotal,

      pendingTotal,

      cashBalance,

      committedBalance,

      isClosed: summary?.isClosed ?? false,

      outstandingMembers,
    });
  } catch (error) {
    return apiError(error);
  }
}