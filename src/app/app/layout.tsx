import { redirect } from "next/navigation";
import { getAuthContext } from "@/lib/auth";
import { VendorAppShellClient } from "@/components/VendorAppShellClient";

export default async function VendorAppLayout({ children }: LayoutProps<"/app">) {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect("/login");
  }
  if (ctx.user.globalRole === "SUPER_ADMIN") {
    redirect("/admin");
  }
  if (!ctx.vendor || !ctx.membershipRole) {
    redirect("/login");
  }

  return (
    <VendorAppShellClient
      businessName={ctx.vendor.businessName}
      userId={ctx.user.id}
      userName={ctx.user.name}
      membershipRole={ctx.membershipRole}
      employeePermissions={ctx.employee?.creditPermission ?? null}
    >
      {children}
    </VendorAppShellClient>
  );
}
