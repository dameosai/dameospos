import DashboardView from "@/components/admin/DashboardView";
import { dashboardMetadata } from "@/components/admin/metadata";

export const metadata = dashboardMetadata;

export default function AdminDashboardPage() {
  return <DashboardView />;
}
