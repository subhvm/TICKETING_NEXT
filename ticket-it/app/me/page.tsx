import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function MePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const role = (session.user as any).role;

  if (role === "ENGINEER") redirect("/engineer");
  redirect("/user");
}
