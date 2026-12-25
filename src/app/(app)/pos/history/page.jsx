import Header from "@/components/pos/Header";
import HistoryTable from "@/components/pos/HistoryTable";
import { historyMetadata } from "@/components/pos/metadata";

// Metadata: internal audit log configured with "donot follow" / nofollow & noindex
export const metadata = historyMetadata;

export default function HistoryPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <Header />
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <HistoryTable />
      </main>
    </div>
  );
}
