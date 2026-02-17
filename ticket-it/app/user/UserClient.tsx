"use client";

import { useEffect, useState } from "react";

type Ticket = {
  id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  assignee?: { email: string };
};

export default function UserPage() {
  const requesterEmail = "user@test.com"; // MVP identity

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  async function loadTickets() {
    const res = await fetch("/api/tickets");
    const data = await res.json();
    setTickets(data.filter((t: any) => t.requester.email === requesterEmail));
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        priority,
        requesterEmail,
      }),
    });
    setTitle("");
    setDescription("");
    setPriority("MEDIUM");
    loadTickets();
  }

  return (
    <main style={{ maxWidth: 700, margin: "40px auto" }}>
      <h1>User Portal</h1>

      <form onSubmit={submit} style={{ display: "grid", gap: 10 }}>
        <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
        <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required />
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          <option>LOW</option>
          <option>MEDIUM</option>
          <option>HIGH</option>
          <option>URGENT</option>
        </select>
        <button type="submit">Submit Ticket</button>
      </form>

      <h2 style={{ marginTop: 30 }}>My Tickets</h2>
      {tickets.map(t => (
        <div key={t.id} style={{ border: "1px solid #ccc", padding: 12, marginTop: 10 }}>
          <strong>{t.title}</strong>
          <p>{t.description}</p>
          <small>
            {t.priority} • {t.status} • Assigned: {t.assignee?.email ?? "Unassigned"}
          </small>
        </div>
      ))}
    </main>
  );
}
