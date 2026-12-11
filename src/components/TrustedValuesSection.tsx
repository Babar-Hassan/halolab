import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { VALUES_METRICS } from "../data/haloContent";
import TrustedClients from "./TrustedClients";

gsap.registerPlugin(ScrollTrigger);

interface TrustedValuesSectionProps {
  onOpenContact: (preselectedService?: string) => void;
}

export default function TrustedValuesSection({ onOpenContact }: TrustedValuesSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".value-metric-card", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".values-metrics-grid",
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef}>
      <TrustedClients />

      {/* Values & AI-Accelerated Section */}
      <section className="pt-20 pb-28 lg:pt-28 lg:pb-44">
        <div className="halo-container">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-10 mb-16 lg:mb-24">
            <div className="flex flex-col items-start gap-5 shrink-0">
              <img
                src="/images/values-ico-mark.avif"
                alt="Crafted by Humans"
                className="w-16 lg:w-24 h-auto object-contain"
              />
              <div className="text-base lg:text-lg leading-snug text-white/90 font-normal">
                Crafted by Humans.
                <br />
                Accelerated by AI
              </div>
            </div>

            <div className="max-w-[50rem]">
              <p className="text-[1.75rem] sm:text-[2.125rem] lg:text-[2.5rem] leading-[1.22] tracking-[-0.02em] text-white font-normal">
                Since 2013, we’ve refined our Design &amp; Development expertise and combined it with{" "}
                <span className="inline-flex items-center align-middle mx-1">
                  <img
                    src="/images/ai-workflows-ico.svg"
                    alt=""
                    className="w-8 h-8 lg:w-11 lg:h-11 inline-block"
                  />
                </span>
                <button
                  type="button"
                  onClick={() => onOpenContact("AI Workflow Integration")}
                  className="values-inline-link text-white hover:text-[#fdc448] transition-colors cursor-pointer"
                >
                  AI-workflows
                </button>{" "}
                and our own{" "}
                <span className="inline-flex items-center align-middle mx-1">
                  <img
                    src="/images/ai-products-ico.svg"
                    alt=""
                    className="w-8 h-8 lg:w-11 lg:h-11 inline-block"
                  />
                </span>
                <button
                  type="button"
                  onClick={() => onOpenContact("AI Product Development")}
                  className="values-inline-link text-white hover:text-[#fdc448] transition-colors cursor-pointer"
                >
                  AI-products
                </button>{" "}
                to help ambitious teams move faster, build smarter, and raise the bar.
              </p>
            </div>
          </div>

          {/* 4 Metric Cards */}
          <div className="values-metrics-grid grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
            {VALUES_METRICS.map((item) => (
              <div
                key={item.value}
                className="value-metric-card bg-white text-[#02021e] rounded-xl px-7 py-7 lg:px-10 lg:py-8 flex items-center justify-between gap-6 shadow-sm"
              >
                <div className="text-sm sm:text-base text-[#02021e]/75 whitespace-pre-line leading-snug font-normal">
                  {item.label}
                </div>
                <div className="text-[2.5rem] sm:text-[3.25rem] lg:text-[4rem] font-medium tracking-[-0.03em] leading-none tabular-nums shrink-0">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
