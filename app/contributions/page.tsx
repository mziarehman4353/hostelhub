"use client";

import { useEffect, useState } from "react";

const money = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function ContributionsPage() {
  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [amount, setAmount] = useState(300000);

  const [rows, setRows] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);

  const load = () =>
    fetch(`/api/contributions?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then(setRows);

  useEffect(() => {
    load();
  }, [month, year]);

  async function generate() {
    if (amount <= 0) {
      alert("Please enter a valid contribution amount.");
      return;
    }

    setBusy(true);

    const r = await fetch("/api/contributions/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        month,
        year,
        amount,
      }),
    });

    setBusy(false);

    const data = await r.json();

    if (!r.ok) {
      alert(data.error);
      return;
    }

    alert(data.message);
    load();
  }

  async function pay(id: string) {
    await fetch(`/api/contributions/${id}/pay`, {
      method: "PATCH",
    });

    load();
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold">
        Monthly Contributions
      </h1>

      <p className="text-gray-600 my-2">
        0 days: free · 1–14 days: half fee · 15+ days: full fee.
      </p>

      <div className="flex flex-wrap gap-2 my-6">
        <input
          className="border rounded p-2 w-24"
          type="number"
          min="1"
          max="12"
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
        />

        <input
          className="border rounded p-2 w-28"
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
        />

        <input
          className="border rounded p-2 w-40"
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          placeholder="Contribution amount"
        />

        <button
          onClick={generate}
          disabled={busy}
          className="bg-black text-white rounded px-4 py-2"
        >
          {busy ? "Generating..." : "Generate this month"}
        </button>
      </div>

      <div className="border rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3">Member</th>
              <th className="text-left p-3">Amount</th>
              <th className="text-left p-3">Payment</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((x) => (
              <tr key={x.id} className="border-t">
                <td className="p-3">{x.user.name}</td>

                <td className="p-3">
                  {money(x.amount)}
                </td>

                <td className="p-3">
                  {x.paid ? (
                    <span className="text-green-700 font-medium">
                      Received
                    </span>
                  ) : (
                    <button
                      onClick={() => pay(x.id)}
                      className="bg-green-700 text-white rounded px-3 py-1"
                    >
                      Mark Received
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td className="p-4 text-center" colSpan={3}>
                  No records yet. Add leave dates first, then generate.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}