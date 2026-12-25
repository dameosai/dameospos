import UsersView from "@/components/admin/UsersView";
import { userMetadata } from "@/components/admin/metadata";

export const metadata = userMetadata;

export default function AdminUsersPage() {
  return <UsersView />;
}
