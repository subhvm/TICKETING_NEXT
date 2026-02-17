"use client";

import { useEffect, useState } from "react";

type Ticket = any;

export default function EngineerPage() {
  const engineerEmail = "engineer@test.com";
  const [open, setOpen] = useState<Ticket[]>([]);
  const [mine, setMine] = useState<Ticket[]>([]);

  async function load() {
    const res = await fetch("/api/tickets");
    const data = await res.json();

    setOpen(data.filter((t: any) => t.status === "OPEN" && !t.assigneeId));
    setMine(data.filter((t: any) => t.assignee?.email === engineerEmail));
  }

  useEffect(() => {
    load();
  }, []);

  async function claim(id: string) {
    await fetch(`/api/tickets/${id}/claim`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ engineerEmail }),
    });
    load();
  }

  async function update(id: string, status: string) {
    await fetch(`/api/tickets/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <main style={{ maxWidth: 900, margin: "40px auto" }}>
      <h1>Engineer Dashboard</h1>

      <h2>Open Queue</h2>
      {open.map((t: any) => (
        <div key={t.id} style={{ border: "1px solid #ccc", padding: 12, marginTop: 10 }}>
          <strong>{t.title}</strong> ({t.priority})
          <p>{t.description}</p>
          <button onClick={() => claim(t.id)}>Claim</button>
        </div>
      ))}

      <h2 style={{ marginTop: 30 }}>My Tickets</h2>
      {mine.map((t: any) => (
        <div key={t.id} style={{ border: "1px solid #ccc", padding: 12, marginTop: 10 }}>
          <strong>{t.title}</strong> ({t.status})
          <p>{t.description}</p>
          <button onClick={() => update(t.id, "RESOLVED")}>Resolve</button>
          <button onClick={() => update(t.id, "CLOSED")}>Close</button>
        </div>
      ))}
    </main>
  );
}
