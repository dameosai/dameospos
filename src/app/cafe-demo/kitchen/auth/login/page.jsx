import { Suspense } from "react";
import LoginView from "@/components/auth/LoginView";
import { authMetadata } from "@/components/kitchen/metadata";

export const metadata = authMetadata;

export default function KitchenAuthLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f4f6f4] dark:bg-[#0f1412] flex items-center justify-center text-sm font-medium text-neutral-500 dark:text-[#9cb3a4]">
          Loading terminal authentication...
        </div>
      }
    >
      <LoginView moduleType="kitchen" />
    </Suspense>
  );
}
