import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";
import { AdminAppShellClient } from "@/components/AdminAppShellClient";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect("/login");
  }
  if (ctx.user.globalRole !== "SUPER_ADMIN") {
    redirect("/app");
  }

  return <AdminAppShellClient userName={ctx.user.name}>{children}</AdminAppShellClient>;
}
