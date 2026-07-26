"use client";

import { useEffect, useState } from "react";

const money = (value?: number | null) =>
  `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

type OutstandingMember = {
  id: string;
  amount: number;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

type DashboardData = {
  activeMembers: number;
  openingBalance: number;
  expectedTotal: number;
  collectedTotal: number;
  outstanding: number;
  expenseTotal: number;
  pendingTotal: number;
  cashBalance: number;
  committedBalance: number;
  isClosed: boolean;
  outstandingMembers: OutstandingMember[];
};

export default function DashboardPage() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);

      const res = await fetch(
        `/api/dashboard?month=${month}&year=${year}`
      );

      const json = await res.json();

      if (!res.ok) {
        alert(json.error ?? "Unable to load dashboard.");
        return;
      }

      setData(json);
    } catch (error) {
      console.error(error);
      alert("Unable to load dashboard.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [month, year]);

  async function closeMonth() {
    if (!confirm(`Close ${month}/${year}?`)) return;

    const res = await fetch("/api/months/close", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        month,
        year,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      alert(json.error);
      return;
    }

    alert("Month closed successfully.");

    load();
  }

  if (loading || !data) {
    return (
      <main className="p-8">
        Loading dashboard...
      </main>
    );
  }

  const cards = [
    ["Active Members", data.activeMembers],
    ["Opening Balance", money(data.openingBalance)],
    ["Expected Contributions", money(data.expectedTotal)],
    ["Collected", money(data.collectedTotal)],
    ["Outstanding", money(data.outstanding)],
    ["Expenses", money(data.expenseTotal)],
    ["Pending Reimbursements", money(data.pendingTotal)],
    ["Cash On Hand", money(data.cashBalance)],
    [
      "Balance After Commitments",
      money(data.committedBalance),
    ],
  ];

  return (
    <main className="p-8 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold">
        HostelHub Dashboard
      </h1>

      <p className="text-gray-600 mt-1">
        Shared food and household fund overview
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

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map(([label, value]) => (
          <section
            key={String(label)}
            className="border rounded-xl bg-white shadow-sm p-5"
          >
            <p className="text-sm text-gray-500">
              {label}
            </p>

            <p className="text-xl font-semibold mt-2">
              {value}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-8 border rounded-xl p-5">
        <h2 className="text-xl font-semibold">
          Accounting Status
        </h2>

        <div className="mt-4 flex items-center gap-3">
          {data.isClosed ? (
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
              🔒 Closed
            </span>
          ) : (
            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
              🟢 Open
            </span>
          )}
        </div>

        {!data.isClosed && (
          <button
            onClick={closeMonth}
            className="mt-5 bg-black text-white px-5 py-2 rounded hover:bg-gray-800"
          >
            Close Month
          </button>
        )}
      </div>

      <div className="mt-8 border rounded-xl p-5">
        <h2 className="text-xl font-semibold">
          Outstanding Contributions
        </h2>

        {data.outstandingMembers.length === 0 ? (
          <p className="text-green-700 mt-3">
            ✅ All members have paid.
          </p>
        ) : (
          <table className="w-full mt-4">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-2">
                  Member
                </th>

                <th className="text-left p-2">
                  Email
                </th>

                <th className="text-left p-2">
                  Amount
                </th>

                <th className="text-left p-2">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {data.outstandingMembers.map(
                (member) => (
                  <tr
                    key={member.id}
                    className="border-t"
                  >
                    <td className="p-2">
                      {member.user.name}
                    </td>

                    <td className="p-2 text-gray-600">
                      {member.user.email}
                    </td>

                    <td className="p-2 font-medium">
                      {money(member.amount)}
                    </td>

                    <td className="p-2">
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-sm">
                        Unpaid
                      </span>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        )}
      </div>

      <p className="mt-6 text-sm text-gray-600">
        Cash on hand deducts only reimbursed expenses.
        Balance after commitments includes all recorded
        expenses, including reimbursement claims that
        have not yet been paid.
      </p>
    </main>
  );
}