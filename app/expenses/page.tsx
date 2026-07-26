"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

const money = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

export default function ExpensesPage() {
  const { data: session } = useSession();

  const now = new Date();

  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [expenses, setExpenses] = useState<any[]>([]);

  const [item, setItem] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("FOOD");
  const [notes, setNotes] = useState("");

  const [editing, setEditing] = useState<any>(null);

  const canManage = session?.user.role !== "MEMBER";

  const load = () =>
    fetch(`/api/expenses?month=${month}&year=${year}`)
      .then((r) => r.json())
      .then(setExpenses);

  useEffect(() => {
    load();
  }, [month, year]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const r = await fetch("/api/expenses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        item,
        amount,
        category,
        month,
        year,
        notes,
      }),
    });

    if (r.ok) {
      setItem("");
      setAmount("");
      setCategory("FOOD");
      setNotes("");
      load();
    } else {
      alert((await r.json()).error);
    }
  }

  async function reimburse(id: string) {
    await fetch(`/api/expenses/${id}/reimburse`, {
      method: "PATCH",
    });

    load();
  }

  async function removeExpense(id: string) {
    if (!confirm("Delete this expense?")) return;

    await fetch(`/api/expenses/${id}`, {
      method: "DELETE",
    });

    load();
  }

  async function saveEdit() {
    const r = await fetch(`/api/expenses/${editing.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(editing),
    });

    if (r.ok) {
      setEditing(null);
      load();
    } else {
      alert((await r.json()).error);
    }
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        Expenses
      </h1>

      <div className="flex gap-2 mb-6">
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
      </div>

      <form
        onSubmit={submit}
        className="grid sm:grid-cols-4 gap-3 border rounded-xl p-4"
      >
        <input
          required
          className="border rounded p-2"
          value={item}
          onChange={(e) => setItem(e.target.value)}
          placeholder="What was bought?"
        />

        <input
          required
          className="border rounded p-2"
          type="number"
          min="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
        />

        <select
          className="border rounded p-2"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {[
            "FOOD",
            "GAS",
            "CLEANING",
            "UTILITIES",
            "OTHER",
          ].map((x) => (
            <option key={x} value={x}>
              {x}
            </option>
          ))}
        </select>

        <button className="bg-black text-white rounded px-4 py-2">
          Add Purchase
        </button>

        <textarea
          className="border rounded p-2 sm:col-span-4"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Notes (optional)"
        />
      </form>

      <p className="text-sm text-gray-600 my-3">
        Your purchase is recorded as a reimbursement claim until the treasurer marks it paid.
      </p>

      <div className="space-y-3">
        {expenses.map((x) => (
          <article
            key={x.id}
            className="border rounded-lg p-4 flex flex-wrap gap-3 items-center"
          >
            <div className="min-w-48 flex-1">
              <strong>{x.item}</strong>

              <p className="text-sm text-gray-500">
                {x.category} · bought by {x.buyer.name}
              </p>

              {x.notes && (
                <p className="text-sm mt-1">
                  Note: {x.notes}
                </p>
              )}
            </div>

            <div className="font-semibold">
              {money(x.amount)}
            </div>

            <span
              className={
                x.reimbursementStatus === "PAID"
                  ? "text-green-700"
                  : "text-amber-700"
              }
            >
              {x.reimbursementStatus === "PAID"
                ? "Repaid"
                : "Awaiting repayment"}
            </span>

            {canManage && (
              <>
                {x.reimbursementStatus === "PENDING" && (
                  <button
                    onClick={() => reimburse(x.id)}
                    className="bg-green-700 text-white rounded px-3 py-1"
                  >
                    Mark Repaid
                  </button>
                )}

                <button
                  className="bg-blue-600 text-white rounded px-3 py-1"
                  onClick={() => setEditing({ ...x })}
                >
                  Edit
                </button>

                {session?.user.role === "ADMIN" && (
                  <button
                    className="bg-red-600 text-white rounded px-3 py-1"
                    onClick={() => removeExpense(x.id)}
                  >
                    Delete
                  </button>
                )}
              </>
            )}
          </article>
        ))}

        {expenses.length === 0 && (
          <p>No expenses recorded for this month.</p>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <div className="bg-white rounded-xl p-6 w-96 space-y-3">
            <h2 className="text-xl font-bold">
              Edit Expense
            </h2>

            <input
              className="border rounded p-2 w-full"
              value={editing.item}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  item: e.target.value,
                })
              }
            />

            <input
              className="border rounded p-2 w-full"
              type="number"
              value={editing.amount}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  amount: Number(e.target.value),
                })
              }
            />

            <select
              className="border rounded p-2 w-full"
              value={editing.category}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  category: e.target.value,
                })
              }
            >
              {[
                "FOOD",
                "GAS",
                "CLEANING",
                "UTILITIES",
                "OTHER",
              ].map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>

            <textarea
              className="border rounded p-2 w-full"
              value={editing.notes || ""}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  notes: e.target.value,
                })
              }
            />

            <div className="flex gap-2 justify-end">
              <button
                className="bg-gray-300 px-3 py-2 rounded"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>

              <button
                className="bg-black text-white px-3 py-2 rounded"
                onClick={saveEdit}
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