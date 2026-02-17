import { prisma } from "@/lib/prisma";

export async function GET() {
  // simple DB call
  await prisma.$queryRaw`SELECT 1`;
  return Response.json({ ok: true });
}
