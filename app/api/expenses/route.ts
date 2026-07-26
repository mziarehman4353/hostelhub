import { apiError, selectedMonth } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { ensureMonthOpen } from "@/lib/monthlock";
import { prisma } from "@/lib/prisma";
import { ExpenseCategory } from "@prisma/client";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    await requireUser();

    const { month, year } = selectedMonth(request);

    const expenses = await prisma.expense.findMany({
      where: {
        month,
        year,
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(expenses);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();

    const body = await request.json();

    const amount = Number(body.amount);
    const month = Number(body.month);
    const year = Number(body.year);

    if (
      !body.item?.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      !Number.isInteger(year)
    ) {
      throw new Error("Invalid expense.");
    }

    // Prevent adding expenses to a closed month
    await ensureMonthOpen(month, year);

    const buyerId =
      user.role === "ADMIN" || user.role === "TREASURER"
        ? body.buyerId || user.id
        : user.id;

    const category = Object.values(ExpenseCategory).includes(body.category)
      ? body.category
      : ExpenseCategory.OTHER;

    const expense = await prisma.expense.create({
      data: {
        item: body.item.trim(),
        amount,
        category,
        buyerId,
        month,
        year,
        notes: body.notes?.trim() || null,
        reimbursementStatus:
          buyerId === user.id && body.alreadyPaid === true
            ? "PAID"
            : "PENDING",
      },
      include: {
        buyer: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(expense);
  } catch (error) {
    return apiError(error);
  }
}