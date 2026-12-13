import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CASE_STUDIES, CaseStudyItem } from "../data/haloContent";

gsap.registerPlugin(ScrollTrigger);

const COUNTER_STEP_DELAY = 700;

interface CaseStudyShowcaseProps {
  onSelectCaseStudy: (study: CaseStudyItem) => void;
}

export default function CaseStudyShowcase({ onSelectCaseStudy }: CaseStudyShowcaseProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [sectionHovered, setSectionHovered] = useState(false);
  const activeIndexRef = useRef(0);
  const targetIndexRef = useRef(0);
  const counterTimeoutRef = useRef<number | null>(null);
  const lastCounterStepRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Scroll-pinned 4-step progression. The page keeps its normal scroll speed;
  // only the counter is throttled so it advances one case at a time.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const scheduleCounterStep = () => {
      if (counterTimeoutRef.current) window.clearTimeout(counterTimeoutRef.current);
      const elapsed = performance.now() - lastCounterStepRef.current;
      const delay = Math.max(0, COUNTER_STEP_DELAY - elapsed);
      counterTimeoutRef.current = window.setTimeout(() => {
        counterTimeoutRef.current = null;
        stepCounter();
      }, delay);
    };

    const stepCounter = () => {
      const current = activeIndexRef.current;
      const target = targetIndexRef.current;
      if (current === target) return;

      const elapsed = performance.now() - lastCounterStepRef.current;
      if (elapsed < COUNTER_STEP_DELAY) {
        scheduleCounterStep();
        return;
      }

      // Move only one case toward the scroll position per interval, so a fast
      // scroll never makes the counter jump through several numbers at once.
      const next = current + Math.sign(target - current);
      activeIndexRef.current = next;
      lastCounterStepRef.current = performance.now();
      setActiveIndex((prev) => (prev !== next ? next : prev));

      if (next !== target) scheduleCounterStep();
    };

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        // Divide [0, 1] evenly into 4 clear scroll segments (0..0.25, 0.25..0.5, 0.5..0.75, 0.75..1)
        targetIndexRef.current = Math.min(
          CASE_STUDIES.length - 1,
          Math.max(0, Math.floor(self.progress * CASE_STUDIES.length - 0.0001))
        );
        stepCounter();
      },
    });

    const handleRefresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleRefresh);
    const timer = window.setTimeout(handleRefresh, 300);

    return () => {
      window.removeEventListener("load", handleRefresh);
      window.clearTimeout(timer);
      if (counterTimeoutRef.current) window.clearTimeout(counterTimeoutRef.current);
      st.kill();
    };
  }, []);

  // Desktop & Tablet hover dialog: gently tracks pointer in open space, parks dead-center when hovering case study or text
  useEffect(() => {
    const section = sectionRef.current;
    const preview = previewRef.current;
    if (!section || !preview) return;

    const mq = window.matchMedia("(min-width: 768px)");
    let xTo: gsap.QuickToFunc | null = null;
    let yTo: gsap.QuickToFunc | null = null;
    let parked = false;

    const setup = () => {
      gsap.killTweensOf(preview);
      if (mq.matches) {
        gsap.set(preview, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1 });
        xTo = gsap.quickTo(preview, "x", { duration: 0.28, ease: "power3.out" });
        yTo = gsap.quickTo(preview, "y", { duration: 0.28, ease: "power3.out" });
      } else {
        xTo = null;
        yTo = null;
        gsap.set(preview, { clearProps: "all" });
      }
    };

    setup();
    mq.addEventListener("change", setup);

    const onMouseMove = (e: MouseEvent) => {
      if (!mq.matches || !xTo || !yTo) return;
      if (parked) {
        xTo(0);
        yTo(0);
        return;
      }
      const rect = section.getBoundingClientRect();
      // Clamped parallax offset so the dialog drifts noticeably with the pointer.
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      xTo(nx * 120);
      yTo(ny * 90);
    };

    const parkCenter = () => {
      if (!mq.matches || !xTo || !yTo) return;
      parked = true;
      xTo(0);
      yTo(0);
    };

    const unpark = () => {
      parked = false;
    };

    const resetCenter = () => {
      parked = false;
      if (!mq.matches || !xTo || !yTo) return;
      xTo(0);
      yTo(0);
    };

    const textWrap = section.querySelector("[data-case-text-wrap]");
    const cardBox = section.querySelector("[data-case-preview-box]");

    section.addEventListener("mousemove", onMouseMove, { passive: true });
    section.addEventListener("mouseleave", resetCenter);
    textWrap?.addEventListener("mouseenter", parkCenter);
    textWrap?.addEventListener("mouseleave", unpark);
    cardBox?.addEventListener("mouseenter", parkCenter);
    cardBox?.addEventListener("mouseleave", unpark);

    return () => {
      mq.removeEventListener("change", setup);
      section.removeEventListener("mousemove", onMouseMove);
      section.removeEventListener("mouseleave", resetCenter);
      textWrap?.removeEventListener("mouseenter", parkCenter);
      textWrap?.removeEventListener("mouseleave", unpark);
      cardBox?.removeEventListener("mouseenter", parkCenter);
      cardBox?.removeEventListener("mouseleave", unpark);
      gsap.killTweensOf(preview);
    };
  }, []);

  const currentStudy = CASE_STUDIES[activeIndex];

  const scrollToCaseIndex = (idx: number) => {
    const wrap = wrapRef.current;
    if (!wrap) {
      activeIndexRef.current = idx;
      targetIndexRef.current = idx;
      setActiveIndex(idx);
      return;
    }
    const scrollable = wrap.offsetHeight - window.innerHeight;
    const targetTop =
      wrap.getBoundingClientRect().top +
      window.scrollY +
      (scrollable * (idx + 0.15)) / CASE_STUDIES.length;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
    targetIndexRef.current = idx;
    activeIndexRef.current = idx;
    setActiveIndex(idx);
  };

  return (
    <div id="case-studies" ref={wrapRef} className="relative bg-[#02021e] h-[400vh]">
      <section
        ref={sectionRef}
        onMouseEnter={() => setSectionHovered(true)}
        onMouseLeave={() => setSectionHovered(false)}
        onClick={() => onSelectCaseStudy(currentStudy)}
        className={`case-study-section sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center py-10 md:py-24 cursor-pointer ${
          sectionHovered ? "is-hovered" : ""
        }`}
      >
        {/* Full-bleed Clip-Path Background Layers */}
        <div className="absolute inset-0 pointer-events-none">
          {CASE_STUDIES.map((study, idx) => (
            <div
              key={study.id}
              className={`case-bg-layer absolute inset-0 ${
                idx <= activeIndex ? "is-active" : ""
              }`}
              style={{ zIndex: idx + 1 }}
            >
              <img src={study.bgImage} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#02021e]/85 via-[#02021e]/45 to-[#02021e]/35" />
            </div>
          ))}
        </div>

        {/* Center Floating Preview Dialog Box (stops & stays steady in center when hovering case study) */}
        <div
          ref={previewRef}
          className="relative md:absolute md:top-1/2 md:left-1/2 z-30 flex flex-col items-center gap-3 mx-auto md:mx-0 mb-4 md:mb-0 px-4 md:px-0 pointer-events-none"
        >
          {/* Top VIEW CASE STUDY label */}
          <div className="case-study-hover-label text-xs font-medium uppercase tracking-[0.06em] text-white">
            VIEW CASE STUDY
          </div>

          {/* Interactive Preview Card */}
          <div
            data-case-preview-box
            onClick={(e) => {
              e.stopPropagation();
              onSelectCaseStudy(currentStudy);
            }}
            className="case-study-videos-box pointer-events-auto relative w-[min(33.75rem,88vw)] md:w-[min(33.75rem,46vw)] h-[14rem] sm:h-[18rem] md:h-[min(25rem,34vw)] rounded-lg overflow-hidden bg-[#0a0d2e] shadow-2xl border border-white/15"
          >
            {CASE_STUDIES.map((study, idx) => (
              <div
                key={study.id}
                className={`case-preview-layer absolute inset-0 ${
                  idx <= activeIndex ? "is-active" : ""
                }`}
                style={{ zIndex: idx + 1 }}
              >
                <img
                  src={study.bgImage}
                  alt={study.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <iframe
                  title={`${study.name} showcase`}
                  src={study.vimeoUrl}
                  className="relative z-10 w-full h-full scale-[1.08] pointer-events-none"
                  allow="autoplay; fullscreen; picture-in-picture"
                />
              </div>
            ))}
          </div>

          {/* Animated 01 / 04 Counter */}
          <div className="case-study-hover-counts flex items-center gap-1 text-xs font-medium tracking-[0.04em] text-white tabular-nums">
            <div className="flex items-center">
              <span>0</span>
              <div className="relative h-[1em] overflow-hidden w-[0.65em]">
                <div
                  className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transform: `translateY(${-activeIndex * 100}%)` }}
                >
                  {CASE_STUDIES.map((s, idx) => (
                    <div
                      key={s.id}
                      className="h-[1em] leading-none flex items-center justify-center"
                    >
                      {idx + 1}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <span className="text-white/75">/ 0{CASE_STUDIES.length}</span>
          </div>
        </div>

        {/* Left Text Column with Vertical Slide Transitions */}
        <div className="halo-container relative z-20 pointer-events-none">
          <div className="relative flex items-center min-h-[13rem]">
            <div
              data-case-text-wrap
              onClick={(e) => {
                e.stopPropagation();
                onSelectCaseStudy(currentStudy);
              }}
              className="pointer-events-auto relative w-full max-w-[21rem] min-h-[11rem]"
            >
              {CASE_STUDIES.map((study, idx) => {
                const isActive = idx === activeIndex;
                const isPrev = idx < activeIndex;
                return (
                  <div
                    key={study.id}
                    className={`group flex flex-col gap-3 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      idx === 0 ? "relative" : "absolute inset-0"
                    } ${
                      isActive
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : isPrev
                        ? "opacity-0 -translate-y-44 pointer-events-none"
                        : "opacity-0 translate-y-44 pointer-events-none"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <h3 className="text-[2rem] lg:text-[2.5rem] font-medium leading-none tracking-[-0.02em] text-white">
                        {study.name}
                      </h3>
                      <ChevronRight className="w-5 h-5 text-white opacity-80 group-hover:translate-x-1 transition-transform" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-sm lg:text-base font-medium text-white">
                      {study.tags.map((tag, i) => (
                        <span key={tag} className="inline-flex items-center gap-2">
                          {i > 0 && (
                            <span className="text-white/60" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <span>{tag}</span>
                        </span>
                      ))}
                    </div>

                    <p className="text-sm lg:text-base text-white/65 leading-relaxed max-w-[21rem]">
                      {study.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4-Step Indicator Dots for quick verification / mobile jump */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex md:hidden items-center gap-2 mt-5 pointer-events-auto"
          >
            {CASE_STUDIES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToCaseIndex(idx)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  idx === activeIndex
                    ? "bg-white text-[#02021e]"
                    : "bg-white/15 text-white/75"
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Right Edge Mouse Scroll Hint Icon */}
        <div
          aria-hidden="true"
          className="hidden md:flex items-center justify-center w-8 h-8 absolute right-8 lg:right-12 top-1/2 -translate-y-1/2 z-20 pointer-events-none"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 2.4C10.4087 2.4 8.88258 3.00676 7.75736 4.08697C6.63214 5.16718 6 6.63226 6 8.1599V15.8399C6 17.3675 6.63214 18.8326 7.75736 19.9128C8.88258 20.993 10.4087 21.5999 12 21.5999C13.5913 21.5999 15.1174 20.993 16.2426 19.9128C17.3679 18.8326 18 17.3675 18 15.8399V8.1599C18 6.63226 17.3679 5.16718 16.2426 4.08697C15.1174 3.00676 13.5913 2.4 12 2.4Z"
              stroke="white"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              className="scroll-hint-wheel"
              d="M12 8V11.5"
              stroke="white"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </section>
    </div>
  );
}
