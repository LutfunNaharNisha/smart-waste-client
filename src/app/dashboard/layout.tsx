import { RoleGuard } from "@/components/guards/RoleGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["CUSTOMER"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
