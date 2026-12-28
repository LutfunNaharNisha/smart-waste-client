import { RoleGuard } from "@/components/guards/RoleGuard";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allow={["OPERATOR"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGuard>
  );
}
