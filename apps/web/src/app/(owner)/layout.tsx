import { redirect } from "next/navigation";
import { COLORS } from "@/shared/lib/theme";
import { SidebarProvider } from "@/features/owner/shared/components/sidebar-context";
import { OwnerSidebar } from "@/features/owner/shared/components/sidebar";
import { OwnerTopBar } from "@/features/owner/shared/components/topbar";
import { ActiveTabProvider } from "@/shared/contexts/active-tab-context";
import { getSessionUser } from "@/features/auth/api/session";

export default async function OwnerLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER") redirect("/admin");

  return (
    <SidebarProvider>
      <div
        className="flex"
        style={{
          background: COLORS.gray50,
          minHeight: "100vh",
          fontFamily:
            'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <OwnerSidebar user={user} />
        <ActiveTabProvider>
          <div className="flex-1 min-w-0 flex flex-col">
            <OwnerTopBar />
            <main className="flex-1 p-3 sm:p-4 lg:p-6 overflow-x-auto">{children}</main>
          </div>
        </ActiveTabProvider>
      </div>
    </SidebarProvider>
  );
}
