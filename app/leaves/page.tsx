"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type Member = {
  id: string;
  name: string;
};

export default function LeavesPage() {
  const { data: session } = useSession();

  const canManage =
    session?.user.role === "ADMIN" ||
    session?.user.role === "TREASURER";

  const [rows, setRows] = useState<any[]>([]);
  const [members, setMembers] = useState<Member[]>([]);

  const [userId, setUserId] = useState("");

  const [startDate, setStart] = useState("");
  const [endDate, setEnd] = useState("");
  const [reason, setReason] = useState("");

  async function load() {
    const res = await fetch("/api/leaves");
    const data = await res.json();
    setRows(data);
  }

  async function loadMembers() {
    const res = await fetch("/api/members");
    const data = await res.json();

    setMembers(data);

    if (data.length > 0) {
      setUserId(data[0].id);
    }
  }

  useEffect(() => {
    load();

    if (canManage) {
      loadMembers();
    }
  }, [canManage]);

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
        userId: canManage ? userId : undefined,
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

    if (canManage && members.length > 0) {
      setUserId(members[0].id);
    }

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
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold">
        Hostel Leave Management
      </h1>

      <p className="text-gray-600 mt-2">
        Leave records are used automatically when monthly
        contributions are generated.
      </p>

      <form
        onSubmit={submit}
        className={`grid gap-3 border rounded-xl p-5 my-6 ${
          canManage
            ? "sm:grid-cols-5"
            : "sm:grid-cols-4"
        }`}
      >
        {canManage && (
          <select
            className="border rounded p-2"
            value={userId}
            onChange={(e) =>
              setUserId(e.target.value)
            }
          >
            {members.map((member) => (
              <option
                key={member.id}
                value={member.id}
              >
                {member.name}
              </option>
            ))}
          </select>
        )}

        <input
          required
          type="date"
          className="border rounded p-2"
          value={startDate}
          onChange={(e) =>
            setStart(e.target.value)
          }
        />

        <input
          required
          type="date"
          className="border rounded p-2"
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
          className="bg-black text-white rounded px-4 py-2 hover:bg-gray-800"
        >
          {canManage
            ? "Add Leave"
            : "Submit Leave"}
        </button>
      </form>

      <div className="space-y-3">
        {rows.map((leave) => (
          <div
            key={leave.id}
            className="border rounded-xl p-4 flex justify-between items-start"
          >
            <div>
              <h3 className="font-semibold">
                {leave.user?.name}
              </h3>

              <p className="text-sm text-gray-600 mt-1">
                {new Date(
                  leave.startDate
                ).toLocaleDateString()}{" "}
                —{" "}
                {new Date(
                  leave.endDate
                ).toLocaleDateString()}
              </p>

              {leave.reason && (
                <p className="text-gray-500 mt-2">
                  {leave.reason}
                </p>
              )}
            </div>

            {canManage && (
              <button
                onClick={() =>
                  removeLeave(leave.id)
                }
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded"
              >
                Delete
              </button>
            )}
          </div>
        ))}

        {rows.length === 0 && (
          <div className="text-center text-gray-500 py-8">
            No leave records found.
          </div>
        )}
      </div>
    </main>
  );
}