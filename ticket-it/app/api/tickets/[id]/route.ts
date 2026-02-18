import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

type PatchBody = {
  status?: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  priority?: "LOW" | "MEDIUM" | "HIGH";
};

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      requester: { select: { id: true, email: true, name: true, role: true } },
      assignee: { select: { id: true, email: true, name: true, role: true } },
    },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  // Access control: requester or assignee engineer (or any engineer if you prefer)
  const isRequester = ticket.requesterId === session.user.id;
  const isAssignee = ticket.assigneeId === session.user.id;
  const isEngineer = user?.role === "ENGINEER";

  if (!isRequester && !isAssignee && !isEngineer) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(ticket);
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  const body = (await req.json()) as PatchBody;

  // Load ticket first for permissions + rules
  const existing = await prisma.ticket.findUnique({
    where: { id },
    select: { id: true, status: true, requesterId: true, assigneeId: true },
  });

  if (!existing) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  const isEngineer = user?.role === "ENGINEER";
  const isRequester = existing.requesterId === session.user.id;
  const isAssignee = existing.assigneeId === session.user.id;

  // Who can update?
  // - Requester can change priority (and maybe description/title if you add later)
  // - Engineer assignee can change status
  // - Engineers can also change priority if you want (optional)
  if (!isRequester && !isAssignee && !isEngineer) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const data: any = {};

  // Priority updates (allowed for requester or engineer)
  if (body.priority) {
    if (!isRequester && !isEngineer) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    data.priority = body.priority;
  }

  // Status updates (ONLY engineers; recommended: only assignee engineer)
  if (body.status) {
    if (!isEngineer) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Optional stricter rule: only assigned engineer can update status
    if (existing.assigneeId && !isAssignee) {
      return NextResponse.json(
        { error: "Only the assignee can update status" },
        { status: 403 }
      );
    }

    data.status = body.status;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const updated = await prisma.ticket.update({
    where: { id },
    data,
    include: {
      requester: { select: { id: true, email: true, name: true, role: true } },
      assignee: { select: { id: true, email: true, name: true, role: true } },
    },
  });

  return NextResponse.json(updated);
}
