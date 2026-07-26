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

  const [editing, setEditing] = useState<any>(null);
  const [note, setNote] = useState("");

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

  async function saveEdit() {
    if (!editing) return;

    const r = await fetch(`/api/contributions/${editing.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Number(editing.amount),
        note,
        paid: editing.paid,
      }),
    });

    if (r.ok) {
      setEditing(null);
      setNote("");
      load();
    } else {
      const data = await r.json();
      alert(data.error ?? "Failed to update contribution.");
    }
  }

  async function remove(id: string) {
    if (!confirm("Delete this contribution?")) return;

    const r = await fetch(`/api/contributions/${id}`, {
      method: "DELETE",
    });

    if (!r.ok) {
      const data = await r.json();
      alert(data.error ?? "Failed to delete contribution.");
      return;
    }

    load();
  }

  return (
    <main className="p-8 max-w-6xl mx-auto">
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
              <th className="text-left p-3">Note</th>
              <th className="text-left p-3">Payment</th>
              <th className="text-left p-3">Actions</th>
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
                  {x.note || "-"}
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

                <td className="p-3 space-x-2">
                  <button
                    onClick={() => {
                      setEditing(x);
                      setNote(x.note || "");
                    }}
                    className="bg-blue-600 text-white rounded px-3 py-1"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => remove(x.id)}
                    className="bg-red-600 text-white rounded px-3 py-1"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {rows.length === 0 && (
              <tr>
                <td
                  className="p-4 text-center"
                  colSpan={5}
                >
                  No records yet. Add leave dates first,
                  then generate.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-lg p-6 w-96 space-y-4">
            <h2 className="text-xl font-semibold">
              Edit Contribution
            </h2>

            <div>
              <label className="block mb-1">
                Amount
              </label>

              <input
                type="number"
                className="border rounded w-full p-2"
                value={editing.amount}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    amount: Number(e.target.value),
                  })
                }
              />
            </div>

            <div>
              <label className="block mb-1">
                Note
              </label>

              <textarea
                className="border rounded w-full p-2"
                rows={3}
                value={note}
                onChange={(e) =>
                  setNote(e.target.value)
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={editing.paid}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    paid: e.target.checked,
                  })
                }
              />

              <span>Paid</span>
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setEditing(null);
                  setNote("");
                }}
                className="border rounded px-4 py-2"
              >
                Cancel
              </button>

              <button
                onClick={saveEdit}
                className="bg-blue-600 text-white rounded px-4 py-2"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}