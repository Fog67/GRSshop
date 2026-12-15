import { redirect } from "next/navigation";
import { auth } from "@/server/auth";

export async function requireUser(returnTo = "/profile") {
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}`);
  }
  return session.user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (!user.roles.includes("ADMIN")) redirect("/");
  return user;
}
