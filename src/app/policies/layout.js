import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";

export default function PoliciesLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900">
      <Navbar />
      <main className="flex-1 bg-gradient-to-b from-[#fff8f4] via-white to-white py-12 sm:py-16">
        {children}
      </main>
      <Footer />
    </div>
  );
}
