import Header from "@/components/kitchen/Header";
import OrdersView from "@/components/kitchen/OrdersView";
import { ordersMetadata } from "@/components/kitchen/metadata";

// Metadata: internal active kitchen orders terminal configured with "donot follow" / nofollow & noindex
export const metadata = ordersMetadata;

export default function KitchenOrdersPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <Header />
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <OrdersView />
      </main>
    </div>
  );
}
