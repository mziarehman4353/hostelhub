"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import LogoutButton from "./LogoutButton";
export default function Navbar() {
  const { data: session, status } = useSession(); const pathname = usePathname();
  if (pathname === "/login" || status === "loading") return null;
  if (!session) return <nav className="border-b p-4"><Link href="/login">Sign in</Link></nav>;
  const canManage = session.user.role === "ADMIN" || session.user.role === "TREASURER";
  return <nav className="border-b p-4 flex flex-wrap gap-4 items-center"><Link href="/dashboard">Dashboard</Link>{canManage && <Link href="/contributions">Contributions</Link>}<Link href="/expenses">Expenses</Link><Link href="/leaves">My leave</Link>{session.user.role === "ADMIN" && <Link href="/members">Members</Link>}{canManage && <Link href="/reports">Reports</Link>}<span className="ml-auto text-sm text-gray-500">{session.user.name} · {session.user.role}</span><LogoutButton /></nav>;
}
