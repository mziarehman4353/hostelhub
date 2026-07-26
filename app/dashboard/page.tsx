"use client";

import { useEffect, useState } from "react";

const money = (value?: number | null) =>
  `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

export default function DashboardPage() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [data, setData] = useState<any>(null);

  useEffect(() => {
    setData(null);

    fetch(`/api/dashboard?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error);
  }, [month, year]);

  if (!data) {
    return (
      <main className="p-8">
        Loading dashboard...
      </main>
    );
  }

  const cards = [
    ["Active Members", data.activeMembers ?? 0],
    ["Expected", money(data.expectedTotal)],
    ["Collected", money(data.collectedTotal)],
    ["Still Unpaid", money(data.outstanding)],
    ["Expenses Committed", money(data.expenseTotal)],
    ["Pending Reimbursements", money(data.pendingTotal)],
    ["Cash on Hand", money(data.cashBalance)],
    ["Balance After Commitments", money(data.committedBalance)],
  ];

  return (
    <main className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">
        HostelHub
      </h1>

      <p className="text-gray-600 mt-1">
        Shared food and household fund
      </p>

      <div className="flex gap-2 my-6">
        <input
          className="border rounded p-2 w-24"
          type="number"
          min={1}
          max={12}
          value={month}
          onChange={(e) =>
            setMonth(Number(e.target.value))
          }
        />

        <input
          className="border rounded p-2 w-28"
          type="number"
          value={year}
          onChange={(e) =>
            setYear(Number(e.target.value))
          }
        />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(([label, value]) => (
          <section
            key={String(label)}
            className="border rounded-xl p-4 bg-white shadow-sm"
          >
            <p className="text-sm text-gray-500">
              {label}
            </p>

            <p className="text-xl font-semibold mt-1">
              {value}
            </p>
          </section>
        ))}
      </div>

      <p className="mt-6 text-sm text-gray-600">
        Cash on hand deducts only reimbursed expenses.
        Balance after commitments includes all recorded
        expenses, even if they have not yet been reimbursed.
      </p>
    </main>
  );
}