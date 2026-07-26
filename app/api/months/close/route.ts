import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { previousMonth } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    await requireUser(["ADMIN", "TREASURER"]);

    const { month, year } = await request.json();

    if (
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year)
    ) {
      throw new Error("Invalid month.");
    }

    const existing = await prisma.monthlySummary.findUnique({
      where: {
        month_year: {
          month,
          year,
        },
      },
    });

    if (existing?.isClosed) {
      return NextResponse.json(
        {
          error: "This month is already closed.",
        },
        {
          status: 400,
        }
      );
    }

    // Check previous month
    const prev = previousMonth(month, year);

    // Skip validation for the very first accounting month
    if (!(month === 1 && year === 2020)) {
      const previous = await prisma.monthlySummary.findUnique({
        where: {
          month_year: {
            month: prev.month,
            year: prev.year,
          },
        },
      });

      if (!previous?.isClosed) {
        return NextResponse.json(
          {
            error: "Please close the previous month first.",
          },
          {
            status: 400,
          }
        );
      }
    }

    const where = {
      month,
      year,
    };

    const [collected, expenses] = await Promise.all([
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
    ]);

    const openingBalance =
      existing?.openingBalance ??
      (
        await prisma.monthlySummary.findUnique({
          where: {
            month_year: {
              month: prev.month,
              year: prev.year,
            },
          },
        })
      )?.closingBalance ??
      0;

    const collectedTotal = collected._sum.amount ?? 0;
    const expenseTotal = expenses._sum.amount ?? 0;
    const closingBalance =
      openingBalance + collectedTotal - expenseTotal;

    const summary = await prisma.monthlySummary.upsert({
      where: {
        month_year: {
          month,
          year,
        },
      },

      create: {
        month,
        year,
        openingBalance,
        collected: collectedTotal,
        expenses: expenseTotal,
        closingBalance,
        isClosed: true,
      },

      update: {
        openingBalance,
        collected: collectedTotal,
        expenses: expenseTotal,
        closingBalance,
        isClosed: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Month ${month}/${year} has been closed successfully.`,
      summary,
    });
  } catch (error) {
    return apiError(error);
  }
}