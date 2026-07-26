"use client";

import { useEffect, useState } from "react";

const money = (value?: number | null) =>
  `Rp ${Number(value ?? 0).toLocaleString("id-ID")}`;

type ReportData = {
  openingBalance?: number;
  collected?: number;
  collectedTotal?: number;
  expenses?: number;
  expenseTotal?: number;
  closingBalance?: number;
  committedBalance?: number;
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
        `/api/dashboard?month=${month}&year=${year}`
      );

      const json = await res.json();

      if (!res.ok) {
        alert(json.error ?? "Failed to load report.");
        return;
      }

      setData(json);
    } catch (err) {
      console.error(err);
      alert("Failed to load report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [month, year]);

  async function closeMonth() {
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
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold">
        Monthly Report
      </h1>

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

        <button
          onClick={closeMonth}
          className="bg-black text-white rounded px-4 py-2"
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
        <div className="border rounded-xl p-6">
          <dl className="grid grid-cols-2 gap-4">
            <dt>Opening Balance</dt>
            <dd>{money(data.openingBalance)}</dd>

            <dt>Contributions Received</dt>
            <dd>
              {money(
                data.collected ??
                  data.collectedTotal
              )}
            </dd>

            <dt>Expenses</dt>
            <dd>
              {money(
                data.expenses ??
                  data.expenseTotal
              )}
            </dd>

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
      )}

      <p className="mt-4 text-sm text-gray-600">
        Closing a month saves a financial snapshot.
        Once closed, financial records for that month
        cannot be modified unless the month is reopened.
      </p>
    </main>
  );
}