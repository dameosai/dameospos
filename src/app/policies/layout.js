import Link from "next/link";
import Image from "next/image";

export default function PoliciesLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#fff8f4]/85 border-b border-orange-100/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/auth/login" className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/logo/dameosai.png"
              alt="DameosPOS"
              width={140}
              height={36}
              className="h-9 w-auto object-contain"
              unoptimized
            />
          </Link>
          <Link
            href="/auth/login"
            className="text-sm font-semibold text-gray-700 hover:text-orange-600 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>
      <main className="flex-1 bg-gradient-to-b from-[#fff8f4] via-white to-white py-12 sm:py-16">
        {children}
      </main>
      <footer className="border-t border-gray-100 bg-white py-6 text-center text-xs text-gray-500">
        Copyright © 2026 DameosPOS
      </footer>
    </div>
  );
}
