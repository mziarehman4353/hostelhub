"use client";

import { useEffect, useState } from "react";

type Member = {
  id: string;
  name: string;
  email: string;
  role: string;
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

  async function addMember(
    e: React.FormEvent
  ) {
    e.preventDefault();

    const res = await fetch("/api/members", {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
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
    }
  }

  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold mb-6">
        Hostel Members
      </h1>

      <form
        onSubmit={addMember}
        className="space-y-4 max-w-md"
      >
        <input
          value={name}
          onChange={(e) =>
            setName(e.target.value)
          }
          placeholder="Name"
          className="w-full border p-2 rounded"
        />

        <input
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          placeholder="Email"
          className="w-full border p-2 rounded"
        />

        <input
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          placeholder="Password"
          type="password"
          className="w-full border p-2 rounded"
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
              className="border rounded p-3"
            >
              <div>
                <strong>
                  {member.name}
                </strong>
              </div>

              <div>
                {member.email}
              </div>

              <div>
                {member.role}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}