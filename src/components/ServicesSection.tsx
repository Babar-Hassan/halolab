import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import lottie from "lottie-web";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HOME_SERVICE_GROUPS } from "../data/haloContent";

gsap.registerPlugin(ScrollTrigger);

// Last known mouse position, kept for the whole page so a row's preview can sit on the cursor
// even when the row only becomes hovered because the page scrolled under a still mouse.
const pointer = { x: 0, y: 0 };

export default function ServicesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const diamondRef = useRef<HTMLDivElement>(null);
  const [diamondLoaded, setDiamondLoaded] = useState(false);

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

  useEffect(() => {
    const track = (event: PointerEvent) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  // Like halo-lab.com: each column's heading fades in, then the row lines draw in from the left
  // and the row text fades up, one after another (100ms apart) as the column scrolls into view.
  useLayoutEffect(() => {
    if (!sectionRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-col]").forEach((col) => {
        const head = col.querySelector("[data-head]");
        const lines = col.querySelectorAll("[data-line]");
        const texts = col.querySelectorAll("[data-row-text]");
        gsap.set(head, { opacity: 0 });
        gsap.set(lines, { scaleX: 0, transformOrigin: "left center" });
        gsap.set(texts, { opacity: 0 });
        gsap
          .timeline({ scrollTrigger: { trigger: col, start: "top 80%", once: true } })
          .to(head, { opacity: 1, duration: 0.4, ease: "power1.out" }, 0)
          .to(lines, { scaleX: 1, duration: 0.4, stagger: 0.1, ease: "power2.out" }, 0)
          .to(texts, { opacity: 1, duration: 0.4, stagger: 0.1, ease: "power1.out" }, 0);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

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
            <div key={group.href} data-col>
              <h3 className="mb-6 lg:mb-8 text-[2rem] lg:text-[2.5rem] font-semibold tracking-[-0.02em]">
                <a href={group.href} data-head className="group flex items-center justify-between">
                  {group.title}
                  <span className="flex items-center gap-3" aria-hidden="true">
                    {/* Hollow circle; on hover navy grows from the centre and the arrow swaps diagonally. */}
                    <span className="relative flex size-8 sm:size-10 lg:size-14 items-center justify-center overflow-hidden rounded-full border border-[#02021e]/30 text-[#02021e] transition-all duration-[400ms] group-hover:border-transparent group-hover:text-white group-focus-visible:border-transparent group-focus-visible:text-white">
                      <span className="absolute inset-0 scale-0 rounded-full bg-[#02021e] transition-transform duration-300 group-hover:scale-100 group-focus-visible:scale-100" />
                      <ArrowUpRight className="relative z-10 size-5 lg:size-6 transition-transform duration-[400ms] ease-[cubic-bezier(.215,.61,.355,1)] group-hover:translate-x-[180%] group-hover:-translate-y-[180%] group-focus-visible:translate-x-[180%] group-focus-visible:-translate-y-[180%] motion-reduce:transition-none" />
                      <ArrowUpRight className="absolute z-10 size-5 lg:size-6 -translate-x-[180%] translate-y-[180%] transition-transform duration-[400ms] ease-[cubic-bezier(.215,.61,.355,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 motion-reduce:transition-none" />
                    </span>
                    <img src={group.illustration} alt="" className="size-8 sm:size-10 lg:size-14 rounded-full object-contain" />
                  </span>
                </a>
              </h3>

              <div className="relative">
                {group.services.map((service) => (
                  <ServiceRow key={service.href} service={service} />
                ))}
                <span data-line className="absolute inset-x-0 bottom-0 h-px bg-[#02021e]/30" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

type ServiceRowProps = { service: { title: string; href: string; preview: string } };

function ServiceRow({ service }: ServiceRowProps) {
  const row = useRef<HTMLAnchorElement>(null);
  const preview = useRef<HTMLSpanElement>(null);

  // The preview sits on the cursor itself (centred). It is re-placed when the mouse enters or moves
  // and also when the page scrolls, because a scroll can put a new row under a mouse that did not move.
  const place = () => {
    if (!row.current || !preview.current) return;
    const rect = row.current.getBoundingClientRect();
    preview.current.style.setProperty(
      "transform",
      `translate3d(${pointer.x - rect.left}px, ${pointer.y - rect.top}px, 0) translate(-50%, -50%)`,
    );
  };

  useEffect(() => {
    const onScroll = () => {
      if (row.current?.matches(":hover")) place();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      ref={row}
      href={service.href}
      onMouseEnter={(event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        place();
      }}
      onMouseMove={(event) => {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        place();
      }}
      className="group relative flex min-h-[3rem] sm:min-h-[3.875rem] lg:min-h-[4.75rem] items-stretch text-left"
    >
      <span data-line className="absolute inset-x-0 top-0 h-px bg-[#02021e]/30" aria-hidden="true" />
      <span data-row-text className="flex items-center gap-1 py-4 pr-6 text-sm sm:text-base lg:text-xl font-medium">
        {service.title}
        {/* The text stays put; only a small chevron slides in from the left. */}
        <span className="size-4 overflow-hidden" aria-hidden="true">
          <ChevronRight className="size-4 -translate-x-full transition-transform duration-300 group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none" />
        </span>
      </span>
      <span ref={preview} className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block" aria-hidden="true">
        {/* Revealed from the bottom, straightening up from a tilt: slower in (.4s), quicker out (.2s).
            It shows on the row but folds away again while the cursor is over the title text. */}
        <img
          src={service.preview}
          alt=""
          className="block w-[9.75rem] h-auto origin-bottom -rotate-[9deg] scale-[.8] [clip-path:inset(100%_0_0)] transition-[clip-path,rotate,scale] duration-200 ease-[ease] group-hover:rotate-0 group-hover:scale-100 group-hover:[clip-path:inset(0)] group-hover:duration-[400ms] group-focus-visible:rotate-0 group-focus-visible:scale-100 group-focus-visible:[clip-path:inset(0)] group-has-[[data-row-text]:hover]:-rotate-[9deg] group-has-[[data-row-text]:hover]:scale-[.8] group-has-[[data-row-text]:hover]:[clip-path:inset(100%_0_0)] group-has-[[data-row-text]:hover]:duration-200 motion-reduce:transition-none"
        />
      </span>
    </a>
  );
}
