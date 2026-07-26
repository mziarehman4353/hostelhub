import { NextResponse } from "next/server";

export function apiError(error: unknown) {
  if (
    error instanceof Error &&
    error.message === "UNAUTHENTICATED"
  ) {
    return NextResponse.json(
      {
        error: "Please sign in.",
      },
      {
        status: 401,
      }
    );
  }

  if (
    error instanceof Error &&
    error.message === "FORBIDDEN"
  ) {
    return NextResponse.json(
      {
        error: "You do not have permission for this action.",
      },
      {
        status: 403,
      }
    );
  }

  if (
    error instanceof Error &&
    error.message === "MONTH_CLOSED"
  ) {
    return NextResponse.json(
      {
        error:
          "This month is already closed. Financial records cannot be modified.",
      },
      {
        status: 400,
      }
    );
  }

  console.error(error);

  return NextResponse.json(
    {
      error: "Unable to complete this request.",
    },
    {
      status: 500,
    }
  );
}

export function selectedMonth(request: Request) {
  const url = new URL(request.url);
  const today = new Date();

  const month = Number(
    url.searchParams.get("month") ??
      today.getMonth() + 1
  );

  const year = Number(
    url.searchParams.get("year") ??
      today.getFullYear()
  );

  if (
    !Number.isInteger(month) ||
    month < 1 ||
    month > 12 ||
    !Number.isInteger(year) ||
    year < 2020
  ) {
    throw new Error("Invalid month.");
  }

  return {
    month,
    year,
  };
}