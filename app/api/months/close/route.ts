import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { previousMonth } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// First accounting month of the HostelHub system
const ACCOUNTING_START_MONTH = 6;
const ACCOUNTING_START_YEAR = 2026;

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

    // Prevent closing months before the accounting system started
    if (
      year < ACCOUNTING_START_YEAR ||
      (year === ACCOUNTING_START_YEAR &&
        month < ACCOUNTING_START_MONTH)
    ) {
      return NextResponse.json(
        {
          error: `Accounting starts from ${ACCOUNTING_START_MONTH}/${ACCOUNTING_START_YEAR}.`,
        },
        {
          status: 400,
        }
      );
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

    const prev = previousMonth(month, year);

    // Skip previous-month validation ONLY for June 2026
    const isFirstAccountingMonth =
      month === ACCOUNTING_START_MONTH &&
      year === ACCOUNTING_START_YEAR;

    if (!isFirstAccountingMonth) {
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
            error: `Please close ${prev.month}/${prev.year} first.`,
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

    let openingBalance = existing?.openingBalance;

    if (openingBalance == null) {
      if (isFirstAccountingMonth) {
        openingBalance = 0;
      } else {
        const previousSummary =
          await prisma.monthlySummary.findUnique({
            where: {
              month_year: {
                month: prev.month,
                year: prev.year,
              },
            },
          });

        openingBalance =
          previousSummary?.closingBalance ?? 0;
      }
    }

    const collectedTotal =
      collected._sum.amount ?? 0;

    const expenseTotal =
      expenses._sum.amount ?? 0;

    const closingBalance =
      openingBalance +
      collectedTotal -
      expenseTotal;

    const summary =
      await prisma.monthlySummary.upsert({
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