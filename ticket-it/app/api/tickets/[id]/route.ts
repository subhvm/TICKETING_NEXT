import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const body = await req.json();

  const updated = await prisma.ticket.update({
    where: { id: params.id },
    data: {
      status: body.status,
      priority: body.priority,
      assigneeId: body.assigneeId,
    },
    include: { requester: true, assignee: true },
  });

  return Response.json(updated);
}
