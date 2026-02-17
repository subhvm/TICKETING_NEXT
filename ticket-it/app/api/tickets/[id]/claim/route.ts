import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body = await req.json();

  const engineer = await prisma.user.findUnique({
    where: { email: body.engineerEmail },
  });

  if (!engineer || engineer.role !== "ENGINEER") {
    return Response.json({ error: "Engineer not found" }, { status: 400 });
  }

  // prevent double-claim: only allow if unassigned
  const ticket = await prisma.ticket.findUnique({ where: { id: params.id } });
  if (!ticket) return Response.json({ error: "Ticket not found" }, { status: 404 });
  if (ticket.assigneeId) {
    return Response.json({ error: "Ticket already assigned" }, { status: 409 });
  }

  const claimed = await prisma.ticket.update({
    where: { id: params.id },
    data: { assigneeId: engineer.id, status: "IN_PROGRESS" },
    include: { requester: true, assignee: true },
  });

  return Response.json(claimed);
}
