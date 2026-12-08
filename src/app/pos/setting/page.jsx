import Header from "@/components/pos/Header";
import SettingsView from "@/components/pos/SettingsView";
import { settingMetadata } from "@/components/pos/metadata";

// Metadata for the POS terminal setting page (configured with "donot follow" / nofollow & noindex)
export const metadata = settingMetadata;

export default function PosSettingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <Header />
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        <SettingsView />
      </main>
    </div>
  );
}
