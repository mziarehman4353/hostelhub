"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function LeavesPage() {
  const { data: session } = useSession();

  const canManage =
    session?.user.role === "ADMIN" ||
    session?.user.role === "TREASURER";

  const [rows, setRows] = useState<any[]>([]);
  const [startDate, setStart] = useState("");
  const [endDate, setEnd] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    const res = await fetch("/api/leaves");
    const data = await res.json();
    setRows(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/leaves", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        startDate,
        endDate,
        reason,
      }),
    });

    const json = await res.json();

    if (!res.ok) {
      alert(json.error);
      return;
    }

    setStart("");
    setEnd("");
    setReason("");

    load();
  }

  async function removeLeave(id: string) {
    if (!confirm("Delete this leave record?")) {
      return;
    }

    const res = await fetch(`/api/leaves/${id}`, {
      method: "DELETE",
    });

    const json = await res.json();

    if (!res.ok) {
      alert(json.error);
      return;
    }

    load();
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold">
        My Hostel Leave
      </h1>

      <p className="text-gray-600 my-2">
        Add every date range you will be away. These
        records are used automatically when monthly
        contributions are generated.
      </p>

      <form
        onSubmit={submit}
        className="grid sm:grid-cols-4 gap-3 border rounded-xl p-4 my-6"
      >
        <input
          required
          className="border rounded p-2"
          type="date"
          value={startDate}
          onChange={(e) =>
            setStart(e.target.value)
          }
        />

        <input
          required
          className="border rounded p-2"
          type="date"
          value={endDate}
          onChange={(e) =>
            setEnd(e.target.value)
          }
        />

        <input
          className="border rounded p-2"
          placeholder="Reason (optional)"
          value={reason}
          onChange={(e) =>
            setReason(e.target.value)
          }
        />

        <button
          className="bg-black text-white rounded px-4 py-2"
        >
          Add Leave
        </button>
      </form>

      <div className="space-y-3">
        {rows.map((leave) => (
          <div
            key={leave.id}
            className="border rounded-lg p-4 flex justify-between items-start"
          >
            <div>
              <strong>
                {leave.user?.name}
              </strong>

              <div className="text-sm text-gray-600 mt-1">
                {new Date(
                  leave.startDate
                ).toLocaleDateString()}{" "}
                —{" "}
                {new Date(
                  leave.endDate
                ).toLocaleDateString()}
              </div>

              {leave.reason && (
                <div className="text-gray-500 mt-1">
                  {leave.reason}
                </div>
              )}
            </div>

            {canManage && (
              <button
                onClick={() =>
                  removeLeave(leave.id)
                }
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                Delete
              </button>
            )}
          </div>
        ))}

        {rows.length === 0 && (
          <p className="text-gray-500">
            No leave records found.
          </p>
        )}
      </div>
    </main>
  );
}