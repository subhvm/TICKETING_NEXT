import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  // basic validation
  const title = String(body.title ?? "").trim();
  const description = String(body.description ?? "").trim();
  const priority = body.priority; // "LOW" | "MEDIUM" | "HIGH" etc based on your enum

  if (!title || !description || !priority) {
    return NextResponse.json(
      { error: "Missing title/description/priority" },
      { status: 400 }
    );
  }

  const ticket = await prisma.ticket.create({
    data: {
      title,
      description,
      priority,
      status: "OPEN",
      requesterId: session.user.id,
    },
    include: {
      requester: { select: { id: true, email: true, name: true, role: true } },
      assignee: { select: { id: true, email: true, name: true, role: true } },
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch user with role from database
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Simple rule:
  // - USER sees their requested tickets
  // - ENGINEER sees (open queue + assigned)
  if (user.role === "ENGINEER") {
    const tickets = await prisma.ticket.findMany({
      where: {
        OR: [{ assigneeId: session.user.id }, { status: "OPEN", assigneeId: null }],
      },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
      include: {
        requester: { select: { id: true, email: true, name: true, role: true } },
        assignee: { select: { id: true, email: true, name: true, role: true } },
      },
    });
    return NextResponse.json(tickets);
  }

  const tickets = await prisma.ticket.findMany({
    where: { requesterId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      requester: { select: { id: true, email: true, name: true, role: true } },
      assignee: { select: { id: true, email: true, name: true, role: true } },
    },
  });

  return NextResponse.json(tickets);
}
