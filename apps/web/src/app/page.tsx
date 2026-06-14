import { Navbar } from "@/app/_components/navbar";
import { Hero } from "@/app/_components/hero";
import { Stats } from "@/app/_components/stats";
import { Features } from "@/app/_components/features";
import { PricingSection } from "@/app/_components/pricing-section";
import { Testimonials } from "@/app/_components/testimonials";
import { Faq } from "@/app/_components/faq";
import { FinalCta } from "@/app/_components/final-cta";
import { Footer } from "@/app/_components/footer";

export default function LandingPage() {
  return (
    <div className="bg-white text-gray-900">
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Features />
        <PricingSection />
        <Testimonials />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
