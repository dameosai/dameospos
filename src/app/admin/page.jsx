import DashboardView from "@/components/admin/DashboardView";
import { adminMetadata } from "@/components/admin/metadata";

export const metadata = adminMetadata;

export default function AdminPage() {
  return <DashboardView />;
}
