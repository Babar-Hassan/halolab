import { useEffect, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Header from "./components/Header";
import HeroShowreelSection from "./components/HeroShowreelSection";
import TrustedValuesSection from "./components/TrustedValuesSection";
import ServicesSection from "./components/ServicesSection";
import CaseStudyShowcase from "./components/CaseStudyShowcase";
import ReasonsSection from "./components/ReasonsSection";
import LoveLettersSection from "./components/LoveLettersSection";
import SuccessArticlesSection from "./components/SuccessArticlesSection";
import FinalCta from "./components/FinalCta";
import {
  CaseStudyModal,
  ShowreelModal,
} from "./components/InteractiveModals";
import { CaseStudyItem, contactHref } from "./data/haloContent";
import { usePagePosition } from "./usePagePosition";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [activeCaseStudy, setActiveCaseStudy] = useState<CaseStudyItem | null>(null);
  usePagePosition();

  // Initialize Lenis smooth scroll & sync with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const handleOpenContact = (service?: string) => {
    window.location.assign(contactHref(service));
  };

  const handleNavigateSection = (selector: string) => {
    const id = selector.replace(/^#/, "");
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#02021e] text-white selection:bg-[#fdc448] selection:text-[#02021e]">
      <Header hideOnScroll />

      <main>
        {/* Top Navy-to-Royal-Blue-to-GreyLight Gradient Canvas */}
        <div className="bg-home-gradient">
          <HeroShowreelSection
            onNavigateSection={handleNavigateSection}
            onOpenShowreel={() => setShowreelOpen(true)}
          />
          <TrustedValuesSection onOpenContact={handleOpenContact} />
        </div>

        {/* Light Canvas: Products & Services */}
        <ServicesSection />

        {/* Dark Canvas: Interactive Case Studies */}
        <CaseStudyShowcase onSelectCaseStudy={setActiveCaseStudy} />

        {/* Dark Canvas: 6 Reasons */}
        <ReasonsSection />

        {/* Dark Canvas + Light Card Stack: Love Letters & Awards */}
        <LoveLettersSection />

        <SuccessArticlesSection />

        <FinalCta />
      </main>

      {/* Modals */}
      <ShowreelModal
        open={showreelOpen}
        onClose={() => setShowreelOpen(false)}
      />
      <CaseStudyModal
        study={activeCaseStudy}
        onClose={() => setActiveCaseStudy(null)}
        onStartSimilar={handleOpenContact}
      />
    </div>
  );
}
