import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
export async function GET() {
  try { const user = await requireUser(); const where = user.role === "MEMBER" ? { userId: user.id } : {}; return NextResponse.json(await prisma.leaveRequest.findMany({ where, include: { user: { select: { id: true, name: true } } }, orderBy: { startDate: "desc" } })); }
  catch (error) { return apiError(error); }
}
export async function POST(request: Request) {
  try { const user = await requireUser(); const body = await request.json(); const startDate = new Date(body.startDate); const endDate = new Date(body.endDate); if (Number.isNaN(+startDate) || Number.isNaN(+endDate) || endDate < startDate) throw new Error("Invalid leave dates."); const userId = (user.role === "ADMIN" || user.role === "TREASURER") && body.userId ? body.userId : user.id; return NextResponse.json(await prisma.leaveRequest.create({ data: { startDate, endDate, reason: body.reason?.trim() || null, userId } })); }
  catch (error) { return apiError(error); }
}
