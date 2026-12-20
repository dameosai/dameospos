import SubscriptionView from "@/components/admin/SubscriptionView";

export const metadata = {
  title: "Subscription — DameosPOS Admin",
  description: "View your DameosPOS subscription package, billing date, price in PKR, and included facilities.",
};

export default function AdminSubscriptionPage() {
  return <SubscriptionView />;
}
