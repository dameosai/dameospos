import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import Gate from "@/components/auth/Gate";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DameosPOS",
  description: "Restaurant POS, Kitchen Display, and Admin Operations",
  keywords: ["Next.js", "React", "JavaScript"],
  authors: [{ name: "Talha Abdullah Bangyal", url: "https://dameosai.com" }],
  creator: "Talha Abdullah Bangyal",
  publisher: "DameosAI",
  icons: {
    icon: "/logo/dameosai-favicon.jpg",
    shortcut: "/logo/dameosai-favicon.jpg",
    apple: "/logo/dameosai-favicon.jpg",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link href="https://fonts.cdnfonts.com/css/sreda" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-[#f4f6f4] dark:bg-[#0f1412] text-gray-900 dark:text-gray-100 antialiased font-sans">
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            try {
              var theme = localStorage.getItem('DameosPOS_pos_theme');
              if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                document.documentElement.classList.add('dark');
              } else {
                document.documentElement.classList.remove('dark');
              }
            } catch (_) {}
          `}
        </Script>
        <Gate>{children}</Gate>
      </body>
    </html>
  );
}
