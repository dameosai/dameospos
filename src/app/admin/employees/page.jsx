import EmployeesView from "@/components/admin/EmployeesView";
import { employeesMetadata } from "@/components/admin/metadata";

export const metadata = employeesMetadata;

export default function AdminEmployeesPage() {
  return <EmployeesView />;
}
