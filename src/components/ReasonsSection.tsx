import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { REASONS } from "../data/haloContent";

gsap.registerPlugin(ScrollTrigger);

export default function ReasonsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".reason-card-item", {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".reasons-grid-wrap",
          start: "top 82%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="reasons"
      ref={sectionRef}
      className="bg-[#02021e] text-white pt-24 pb-24 lg:pt-32 lg:pb-32"
    >
      <div className="halo-container">
        {/* Centered Header */}
        <div className="flex flex-col items-center text-center mb-16 lg:mb-24">
          <div className="font-serif-italic text-[1.125rem] lg:text-[1.375rem] text-white/60 mb-3">
            Our key advantages
          </div>
          <h2
            className="text-[2.25rem] sm:text-[3rem] lg:text-[3.5rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white max-w-[34rem]"
            style={{ textWrap: "balance" }}
          >
            6 reasons why clients choose Halo Lab
          </h2>
        </div>

        {/* 3x2 Cross-Grid */}
        <div className="reasons-grid-wrap relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 lg:gap-x-16 lg:gap-y-20">
          {/* Desktop Structural Cross-Grid Dividers */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-0 bottom-0 left-[32.5%] w-px bg-white/25 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-0 bottom-0 left-[67.5%] w-px bg-white/25 pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute left-0 right-0 top-1/2 h-px bg-white/25 pointer-events-none"
          />

          {REASONS.map((reason) => (
            <div
              key={reason.id}
              className="reason-card-item flex flex-col items-start gap-6 lg:px-4"
            >
              <img
                src={reason.icon}
                alt=""
                className="w-14 h-14 object-contain"
              />
              <div>
                <h3 className="text-xl lg:text-2xl font-medium tracking-[-0.02em] leading-snug text-white mb-3">
                  {reason.title}
                </h3>
                <p className="text-sm lg:text-base text-white/70 leading-relaxed max-w-[21rem]">
                  {reason.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
