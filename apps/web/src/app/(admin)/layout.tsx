import { redirect } from "next/navigation";
import { COLORS } from "@/shared/lib/theme";
import { BreadcrumbProvider } from "@/features/admin/shared/components/breadcrumb-context";
import { SidebarProvider } from "@/features/admin/shared/components/sidebar-context";
import { AdminSidebar } from "@/features/admin/shared/components/sidebar";
import { AdminTopBar } from "@/features/admin/shared/components/topbar";
import { ActiveTabProvider } from "@/shared/contexts/active-tab-context";
import { getSessionUser } from "@/features/auth/api/session";
import { getSidebarCounts } from "@/features/admin/shared/api/views";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "SUPER_ADMIN") redirect("/owner/dashboard");

  // Angka sidebar (count/badge) dari endpoint stats — mock BFF kini, BE nanti.
  const counts = await getSidebarCounts();

  return (
    <SidebarProvider>
      <div
        className="flex"
        style={{
          background: COLORS.gray50,
          minHeight: "100vh",
          fontFamily: 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <AdminSidebar user={user} counts={counts} />
        <BreadcrumbProvider>
          <ActiveTabProvider>
            <div className="flex-1 min-w-0 flex flex-col">
              <AdminTopBar />
              <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-x-auto">{children}</main>
            </div>
          </ActiveTabProvider>
        </BreadcrumbProvider>
      </div>
    </SidebarProvider>
  );
}
