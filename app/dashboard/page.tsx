"use client";
import { useEffect, useState } from "react";
const money = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;
export default function DashboardPage() {
  const now = new Date(); const [month, setMonth] = useState(now.getMonth() + 1); const [year, setYear] = useState(now.getFullYear()); const [data, setData] = useState<any>();
  useEffect(() => { setData(undefined); fetch(`/api/dashboard?month=${month}&year=${year}`).then(r => r.json()).then(setData); }, [month, year]);
  if (!data) return <main className="p-8">Loading dashboard…</main>;
  const cards = [["Active members", data.activeMembers], ["Expected", money(data.expectedTotal)], ["Collected", money(data.collectedTotal)], ["Still unpaid", money(data.outstanding)], ["Expenses committed", money(data.expenseTotal)], ["Pending reimbursements", money(data.pendingTotal)], ["Cash on hand", money(data.cashBalance)], ["Balance after commitments", money(data.committedBalance)]];
  return <main className="p-8 max-w-6xl mx-auto"><h1 className="text-3xl font-bold">HostelHub</h1><p className="text-gray-600 mt-1">Shared food and household fund</p><div className="flex gap-2 my-6"><input aria-label="Month" className="border rounded p-2 w-24" type="number" min="1" max="12" value={month} onChange={e => setMonth(+e.target.value)} /><input aria-label="Year" className="border rounded p-2 w-28" type="number" value={year} onChange={e => setYear(+e.target.value)} /></div><div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{cards.map(([label, value]) => <section key={String(label)} className="border rounded-xl p-4 bg-white shadow-sm"><p className="text-sm text-gray-500">{label}</p><p className="text-xl font-semibold mt-1">{value}</p></section>)}</div><p className="mt-6 text-sm text-gray-600">Cash on hand only deducts reimbursements already paid. Balance after commitments reserves all recorded purchases, including claims the treasurer still needs to repay.</p></main>;
}
