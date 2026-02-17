import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import UserClient from "./UserClient";

export default async function UserPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <UserClient />;
}
