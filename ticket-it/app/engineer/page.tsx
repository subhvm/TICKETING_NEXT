import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import EngineerClient from "./EngineerClient";

export default async function EngineerPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if ((session.user as any).role !== "ENGINEER") redirect("/user");
  return <EngineerClient />;
}
