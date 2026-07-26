import { apiError, selectedMonth } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { previousMonth } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    await requireUser();

    const { month, year } = selectedMonth(request);

    const prev = previousMonth(month, year);

    const where = { month, year };

    const [
      summary,
      previousSummary,
      activeMembers,
      expected,
      collected,
      expenses,
      pendingExpenses,
      paidExpenses,
      outstandingMembers,
      expenseByCategory,
    ] = await Promise.all([
      prisma.monthlySummary.findUnique({
        where: {
          month_year: {
            month,
            year,
          },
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

      prisma.user.count({
        where: {
          isActive: true,
        },
      }),

      prisma.monthlyContribution.aggregate({
        where,
        _sum: {
          amount: true,
        },
      }),

      prisma.monthlyContribution.aggregate({
        where: {
          ...where,
          paid: true,
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.expense.aggregate({
        where,
        _sum: {
          amount: true,
        },
      }),

      prisma.expense.aggregate({
        where: {
          ...where,
          reimbursementStatus: "PENDING",
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.expense.aggregate({
        where: {
          ...where,
          reimbursementStatus: "PAID",
        },
        _sum: {
          amount: true,
        },
      }),

      prisma.monthlyContribution.findMany({
        where: {
          ...where,
          paid: false,
        },
        include: {
          user: {
            select: {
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

      prisma.expense.groupBy({
        by: ["category"],
        where,
        _sum: {
          amount: true,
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
      pendingExpenses._sum.amount ?? 0;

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

    const collectionRate =
      expectedTotal === 0
        ? 100
        : Number(
            (
              (collectedTotal /
                expectedTotal) *
              100
            ).toFixed(1)
          );

    return NextResponse.json({
      month,
      year,

      isClosed:
        summary?.isClosed ?? false,

      openingBalance,

      expectedTotal,

      collectedTotal,

      outstanding,

      expenseTotal,

      pendingTotal,

      paidExpenseTotal,

      cashBalance,

      committedBalance,

      closingBalance:
        summary?.closingBalance ??
        committedBalance,

      collectionRate,

      activeMembers,

      outstandingMembers,

      expenseByCategory,
    });
  } catch (error) {
    return apiError(error);
  }
}