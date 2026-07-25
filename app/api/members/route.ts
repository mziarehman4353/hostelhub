import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
export async function GET() {
 try { await requireUser(); return NextResponse.json(await prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true } })); }
 catch (error) { return apiError(error); }
}
export async function POST(request: Request) {
 try { await requireUser(["ADMIN"]); const body = await request.json(); if (!body.name?.trim() || !/^\S+@\S+\.\S+$/.test(body.email || "") || typeof body.password !== "string" || body.password.length < 8) throw new Error("Name, valid email and an 8-character password are required."); const role = ["MEMBER", "TREASURER", "ADMIN"].includes(body.role) ? body.role : "MEMBER"; const member = await prisma.user.create({ data: { name: body.name.trim(), email: body.email.toLowerCase().trim(), password: await bcrypt.hash(body.password, 12), role } }); return NextResponse.json({ id: member.id, name: member.name, email: member.email, role: member.role }); }
 catch (error) { return apiError(error); }
}
