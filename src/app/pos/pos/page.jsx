import { Suspense } from "react";
import PosClient from "./PosClient";
import { posMetadata } from "@/components/pos/metadata";

// Metadata imported from the separate metadata file
// Set to "donot follow" / nofollow and noindex for tracking protection
export const metadata = posMetadata;

export default function PosPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-500 dark:text-gray-400 font-sans text-sm">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-3 border-[#254d38] dark:border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            <span>Loading Sajiwa POS Terminal...</span>
          </div>
        </div>
      }
    >
      <PosClient />
    </Suspense>
  );
}
