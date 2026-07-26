"use client";

import { useEffect, useState } from "react";

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function loadMembers() {
    const res = await fetch("/api/members");
    const data = await res.json();
    setMembers(data);
  }

  useEffect(() => {
    loadMembers();
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();

    const res = await fetch("/api/members", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
      }),
    });

    if (res.ok) {
      setName("");
      setEmail("");
      setPassword("");
      loadMembers();
    } else {
      const data = await res.json();
      alert(data.error);
    }
  }

  async function toggleStatus(member: Member) {
    await fetch(`/api/members/${member.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isActive: !member.isActive,
      }),
    });

    loadMembers();
  }

  async function deleteMember(id: string) {
    if (!confirm("Delete this member?")) return;

    const res = await fetch(`/api/members/${id}`, {
      method: "DELETE",
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    loadMembers();
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        Hostel Members
      </h1>

      <form
        onSubmit={addMember}
        className="space-y-4 max-w-md border rounded-xl p-4"
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name"
          className="w-full border p-2 rounded"
          required
        />

        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          type="email"
          className="w-full border p-2 rounded"
          required
        />

        <input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          className="w-full border p-2 rounded"
          required
        />

        <button
          type="submit"
          className="bg-black text-white px-4 py-2 rounded"
        >
          Add Member
        </button>
      </form>

      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">
          Members
        </h2>

        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="border rounded p-4 flex justify-between items-center"
            >
              <div>
                <strong>{member.name}</strong>

                <p>{member.email}</p>

                <p>Role: {member.role}</p>

                <p
                  className={
                    member.isActive
                      ? "text-green-700"
                      : "text-red-700"
                  }
                >
                  {member.isActive
                    ? "Active"
                    : "Inactive"}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => toggleStatus(member)}
                  className={
                    member.isActive
                      ? "bg-yellow-600 text-white px-3 py-1 rounded"
                      : "bg-green-600 text-white px-3 py-1 rounded"
                  }
                >
                  {member.isActive
                    ? "Deactivate"
                    : "Activate"}
                </button>

                <button
                  onClick={() => deleteMember(member.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}

          {members.length === 0 && (
            <p className="text-gray-500">
              No members found.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}