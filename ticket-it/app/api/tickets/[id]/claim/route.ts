import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: ticketId } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if ((session.user as any).role !== "ENGINEER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!ticketId) {
    return NextResponse.json({ error: "Missing ticket id" }, { status: 400 });
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id: ticketId },
    select: { id: true, status: true, assigneeId: true },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }

  if (ticket.status === "RESOLVED" || ticket.status === "CLOSED") {
    return NextResponse.json(
      { error: "Ticket already resolved/closed" },
      { status: 409 }
    );
  }

  if (ticket.assigneeId && ticket.assigneeId !== session.user.id) {
    return NextResponse.json(
      { error: "Ticket already claimed by another engineer" },
      { status: 409 }
    );
  }

  const updated = await prisma.ticket.update({
    where: { id: ticketId },
    data: { assigneeId: session.user.id, status: "IN_PROGRESS" },
    include: {
      requester: { select: { id: true, email: true, name: true, role: true } },
      assignee: { select: { id: true, email: true, name: true, role: true } },
    },
  });

  return NextResponse.json(updated);
}
