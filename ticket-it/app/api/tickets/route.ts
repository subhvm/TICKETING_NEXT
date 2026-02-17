import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as any;
  const priority = searchParams.get("priority") as any;

  const tickets = await prisma.ticket.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(priority ? { priority } : {}),
    },
    include: { requester: true, assignee: true },
    orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
  });

  return Response.json(tickets);
}

export async function POST(req: Request) {
  const body = await req.json();

  // MVP: identify requester by email (we’ll add real auth later)
  const requester = await prisma.user.findUnique({
    where: { email: body.requesterEmail },
  });

  if (!requester) {
    return Response.json({ error: "Requester not found" }, { status: 400 });
  }

  const ticket = await prisma.ticket.create({
    data: {
      title: body.title,
      description: body.description,
      priority: body.priority ?? "MEDIUM",
      requesterId: requester.id,
    },
    include: { requester: true, assignee: true },
  });

  return Response.json(ticket, { status: 201 });
}
