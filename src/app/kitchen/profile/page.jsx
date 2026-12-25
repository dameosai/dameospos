import Header from "@/components/kitchen/Header";
import ProfileView from "@/components/kitchen/ProfileView";
import { profileMetadata } from "@/components/kitchen/metadata";

// Metadata for the Kitchen agent profile page (configured with "donot follow" / nofollow & noindex)
export const metadata = profileMetadata;

export default function KitchenProfilePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      <Header />
      <main className="flex-1 py-6 w-[95%] md:w-[80%] mx-auto">
        <ProfileView />
      </main>
    </div>
  );
}
