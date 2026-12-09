import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import PartnerStrip from "@/components/home/PartnerStrip";
import FeaturesSection from "@/components/home/FeaturesSection";
import SmoothSimpleSection from "@/components/home/SmoothSimpleSection";
import GrowthSection from "@/components/home/GrowthSection";
import FaqSection from "@/components/home/FaqSection";
import PricingSection from "@/components/home/PricingSection";
import Footer from "@/components/home/Footer";

export const metadata = {
  title: "DameosPOS — Restaurant Growth, Simplified",
  description:
    "All-in-one Restaurant Point of Sale terminal, live Kitchen Display System, table reservations, immutable audit history, and executive analytics.",
};

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-sans">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <PartnerStrip />
        <FeaturesSection />
        <SmoothSimpleSection />
        <GrowthSection />
        <FaqSection />
        <PricingSection />
      </main>
      <Footer />
    </div>
  );
}
