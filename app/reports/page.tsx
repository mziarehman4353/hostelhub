"use client";

import { useEffect, useState } from "react";

const money = (value?: number | null) =>
  `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

type ExpenseCategorySummary = {
  category: string;
  _sum: {
    amount: number | null;
  };
};

type OutstandingMember = {
  id: string;
  amount: number;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

type ReportData = {
  openingBalance: number;
  closingBalance: number;
  committedBalance: number;

  expectedTotal: number;
  collectedTotal: number;
  outstanding: number;
  collectionRate: number;

  expenseTotal: number;
  expenseByCategory: ExpenseCategorySummary[];

  outstandingMembers: OutstandingMember[];
};

export default function ReportsPage() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setLoading(true);

      const res = await fetch(
        `/api/reports?month=${month}&year=${year}`
      );

      const json = await res.json();

      if (!res.ok) {
        alert(json.error ?? "Failed to load report.");
        return;
      }

      setData(json);
    } catch (error) {
      console.error(error);
      alert("Failed to load report.");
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

    alert(json.message ?? "Month closed successfully.");

    load();
  }

  return (
    <main className="max-w-5xl mx-auto p-8">
      <h1 className="text-3xl font-bold">
        Monthly Financial Report
      </h1>

      <p className="text-gray-600 mt-2">
        Review monthly collections, expenses,
        outstanding payments, and financial status.
      </p>

      <div className="flex flex-wrap gap-3 my-6">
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

        <button
          onClick={closeMonth}
          className="bg-black text-white rounded px-5 py-2"
        >
          Close Month
        </button>
      </div>

      {loading && (
        <p className="text-gray-600">
          Loading report...
        </p>
      )}

      {!loading && data && (
        <>
          {/* Financial Overview */}
          <div className="border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Financial Overview
            </h2>

            <dl className="grid grid-cols-2 gap-4">
              <dt>Opening Balance</dt>
              <dd>{money(data.openingBalance)}</dd>

              <dt>Collected</dt>
              <dd>{money(data.collectedTotal)}</dd>

              <dt>Total Expenses</dt>
              <dd>{money(data.expenseTotal)}</dd>

              <dt className="font-bold">
                Closing Balance
              </dt>

              <dd className="font-bold">
                {money(
                  data.closingBalance ??
                    data.committedBalance
                )}
              </dd>
            </dl>
          </div>

          {/* Collection Summary */}
          <div className="mt-8 border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Collection Summary
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <p>Expected</p>
              <p>{money(data.expectedTotal)}</p>

              <p>Collected</p>
              <p>{money(data.collectedTotal)}</p>

              <p>Outstanding</p>
              <p className="text-red-600">
                {money(data.outstanding)}
              </p>

              <p>Collection Rate</p>
              <p>{data.collectionRate}%</p>
            </div>
          </div>

          {/* Expense Breakdown */}
          <div className="mt-8 border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Expense Breakdown
            </h2>

            {data.expenseByCategory.length === 0 ? (
              <p className="text-gray-600">
                No expenses recorded.
              </p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">
                      Category
                    </th>

                    <th className="text-left py-2">
                      Amount
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {data.expenseByCategory.map((x) => (
                    <tr key={x.category}>
                      <td className="py-2">
                        {x.category}
                      </td>

                      <td>
                        {money(x._sum.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Outstanding Members */}
          <div className="mt-8 border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">
              Outstanding Contributions
            </h2>

            {data.outstandingMembers.length === 0 ? (
              <p className="text-green-700">
                ✅ Everyone has paid.
              </p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">
                      Member
                    </th>

                    <th className="text-left py-2">
                      Email
                    </th>

                    <th className="text-left py-2">
                      Amount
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
                        <td className="py-2">
                          {member.user.name}
                        </td>

                        <td className="py-2 text-gray-600">
                          {member.user.email}
                        </td>

                        <td className="py-2 text-red-600 font-medium">
                          {money(member.amount)}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Financial Summary */}
          <div className="mt-8 border rounded-xl bg-gray-50 p-6">
            <h2 className="text-xl font-bold mb-4">
              Financial Summary
            </h2>

            <ul className="space-y-3 text-gray-700">
              <li>
                Opening Balance:
                <strong>
                  {" "}
                  {money(data.openingBalance)}
                </strong>
              </li>

              <li>
                Collected This Month:
                <strong>
                  {" "}
                  {money(data.collectedTotal)}
                </strong>
              </li>

              <li>
                Expenses:
                <strong>
                  {" "}
                  {money(data.expenseTotal)}
                </strong>
              </li>

              <li>
                Closing Balance:
                <strong>
                  {" "}
                  {money(
                    data.closingBalance ??
                      data.committedBalance
                  )}
                </strong>
              </li>

              <li>
                Outstanding Contributions:
                <strong>
                  {" "}
                  {money(data.outstanding)}
                </strong>
              </li>
            </ul>
          </div>
        </>
      )}

      <p className="mt-8 text-sm text-gray-600">
        Closing a month creates a permanent financial
        snapshot. Once a month has been closed, its
        contributions and expenses cannot be modified
        unless the month is reopened by an administrator.
      </p>
    </main>
  );
}