export function daysInMonth(
  year: number,
  month: number
) {
  return new Date(year, month, 0).getDate();
}

export function overlapDays(
  leaveStart: Date,
  leaveEnd: Date,
  month: number,
  year: number
) {
  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(
    year,
    month - 1,
    daysInMonth(year, month)
  );

  const start =
    leaveStart > monthStart
      ? leaveStart
      : monthStart;

  const end =
    leaveEnd < monthEnd
      ? leaveEnd
      : monthEnd;

  if (start > end) {
    return 0;
  }

  return (
    Math.floor(
      (end.getTime() - start.getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1
  );
}