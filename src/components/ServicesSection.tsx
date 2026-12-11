import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import lottie from "lottie-web";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOME_SERVICE_GROUPS } from "../data/haloContent";

gsap.registerPlugin(ScrollTrigger);

export default function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const diamondRef = useRef<HTMLDivElement>(null);
  const [diamondLoaded, setDiamondLoaded] = useState(false);
  const [hoveredPreview, setHoveredPreview] = useState<{
    href: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (!diamondRef.current || !sectionRef.current) return;
    const anim = lottie.loadAnimation({
      container: diamondRef.current,
      renderer: "canvas",
      loop: false,
      autoplay: false,
      path: "/documents/diamond.json",
    });

    let st: ScrollTrigger | undefined;
    anim.addEventListener("DOMLoaded", () => {
      setDiamondLoaded(true);
      st = ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 90%",
        end: "bottom 20%",
        scrub: true,
        onUpdate: (self) => {
          const frame = self.progress * (anim.totalFrames - 1);
          anim.goToAndStop(frame, true);
        },
      });
    });

    return () => {
      st?.kill();
      anim.destroy();
    };
  }, []);

  const handleRowMouseMove = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHoveredPreview({
      href,
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative bg-[#f5f5f7] text-[#02021e] pt-36 pb-20 lg:pt-48 lg:pb-24 overflow-hidden"
    >
      {/* Floating Diamond Crystal Visual */}
      <div className="flex justify-center pointer-events-none select-none mb-6 -mt-20 lg:-mt-28">
        <div
          ref={diamondRef}
          className={`hidden md:block w-52 h-52 lg:w-64 lg:h-64 transition-opacity duration-500 ${
            diamondLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
        {!diamondLoaded && (
          <img
            src="/images/crystal.avif"
            alt="Prism crystal"
            className="hidden md:block w-52 h-52 object-contain"
          />
        )}
        <img
          src="/images/crystal.avif"
          alt="Prism crystal"
          className="md:hidden w-40 h-40 object-contain"
        />
      </div>

      <div className="halo-container relative z-10">
        {/* Section Heading */}
        <div className="flex justify-center text-center mb-16 lg:mb-24">
          <h2
            className="max-w-[48rem] text-[2.25rem] sm:text-[3.5rem] lg:text-[4.5rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#02021e]"
            style={{ textWrap: "balance" }}
          >
            We take products from vision to brilliance
          </h2>
        </div>

        {/* Design & Development Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-16">
          {HOME_SERVICE_GROUPS.map((group) => (
            <div key={group.href}>
              <h3 className="mb-8 text-[2rem] lg:text-[2.5rem] font-semibold tracking-[-0.02em]">
                <a href={group.href} className="group flex items-center justify-between">
                  {group.title}
                  <span className="flex items-center gap-3" aria-hidden="true">
                    <span className="w-10 h-10 rounded-full bg-[#02021e] text-white flex items-center justify-center group-hover:bg-[#3719ca] transition-colors">
                      <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                    <img src={group.illustration} alt="" className="w-12 h-12 object-contain" />
                  </span>
                </a>
              </h3>

              <div className="divide-y divide-[#02021e]/20 border-y border-[#02021e]/20">
                {group.services.map((service) => (
                  <a
                    key={service.href}
                    href={service.href}
                    onMouseMove={(e) => handleRowMouseMove(e, service.href)}
                    onMouseLeave={() => setHoveredPreview(null)}
                    className="group relative w-full min-h-[4.75rem] py-4 flex items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-2 text-lg lg:text-xl font-medium group-hover:translate-x-1.5 transition-transform duration-200">
                      {service.title}
                      <ChevronRight aria-hidden="true" className="w-4 h-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-hover:translate-x-1 transition-all" />
                    </span>
                    {hoveredPreview?.href === service.href && (
                      <span
                        className="hidden lg:block pointer-events-none absolute z-40 w-56 h-40 rounded-xl overflow-hidden shadow-2xl border border-[#02021e]/10 bg-white -translate-y-1/2"
                        style={{
                          left: `${Math.min(340, Math.max(180, hoveredPreview.x + 32))}px`,
                          top: `${hoveredPreview.y}px`,
                        }}
                      >
                        <img src={service.preview} alt="" className="w-full h-full object-cover" />
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
