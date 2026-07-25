import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { overlapDays } from "@/lib/monthutils";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    await requireUser(["ADMIN", "TREASURER"]);
    const { month, year } = await request.json();
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)) throw new Error("Invalid month.");
    const [members, settings] = await Promise.all([prisma.user.findMany({ where: { isActive: true } }), prisma.hostelSettings.findFirst()]);
    const monthlyFee = settings?.monthlyFee ?? 300000;
    const threshold = settings?.halfStayThreshold ?? 15;
    const totalDays = new Date(year, month, 0).getDate();
    let generated = 0;
    for (const member of members) {
      const leaves = await prisma.leaveRequest.findMany({ where: { userId: member.id, approved: true } });
      const absentDays = Math.min(totalDays, leaves.reduce((sum, leave) => sum + overlapDays(leave.startDate, leave.endDate, month, year), 0));
      const stayedDays = totalDays - absentDays;
      const amount = stayedDays <= 0 ? 0 : stayedDays < threshold ? monthlyFee / 2 : monthlyFee;
      const existing = await prisma.monthlyContribution.findFirst({ where: { userId: member.id, month, year } });
      if (!existing) { await prisma.monthlyContribution.create({ data: { month, year, amount, userId: member.id } }); generated++; }
    }
    return NextResponse.json({ success: true, generated, message: `Generated ${generated} contribution records.` });
  } catch (error) { return apiError(error); }
}
