import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import lottie, { AnimationItem } from "lottie-web";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HERO_TEAMS } from "../data/haloContent";
import Starfield from "./Starfield";

gsap.registerPlugin(ScrollTrigger);

interface HeroShowreelSectionProps {
  onNavigateSection: (id: string) => void;
  onOpenShowreel: () => void;
}

export default function HeroShowreelSection({
  onNavigateSection,
  onOpenShowreel,
}: HeroShowreelSectionProps) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const lottieRef = useRef<HTMLDivElement>(null);
  const lottieAnimRef = useRef<AnimationItem | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement>(null);
  const showreelClipRef = useRef<HTMLDivElement>(null);
  const showreelCursorRef = useRef<HTMLSpanElement>(null);
  const showreelScopeRef = useRef<HTMLDivElement>(null);

  const [lottieReady, setLottieReady] = useState(false);

  function trackShowreelPointer(event: PointerEvent<HTMLDivElement>) {
    const cursor = showreelCursorRef.current;
    const scope = showreelScopeRef.current;
    const canHover = event.pointerType !== "touch";
    event.currentTarget.toggleAttribute("data-hover-pointer", canHover);
    if (!canHover || !cursor || !scope) return;

    // Keep the cursor in coordinates relative to the showreel section so it
    // scrolls with the page instead of floating over other sections.
    const rect = scope.getBoundingClientRect();
    cursor.style.left = `${event.clientX - rect.left}px`;
    cursor.style.top = `${event.clientY - rect.top}px`;
  }

  function clearShowreelPointer(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.removeAttribute("data-hover-pointer");
  }

  // Load Halo Lab Hero Lottie Hand + Crystal — scrubbed by MOUSE_X (exact IX2 a-57 behavior!)
  useEffect(() => {
    if (!lottieRef.current) return;
    const anim = lottie.loadAnimation({
      container: lottieRef.current,
      renderer: "canvas",
      loop: false,
      autoplay: false,
      path: "/documents/hero_animation.json",
    });
    lottieAnimRef.current = anim;

    const frameState = { frame: 30 };

    anim.addEventListener("DOMLoaded", () => {
      setLottieReady(true);
      const midFrame = Math.floor((anim.totalFrames - 1) * 0.5);
      frameState.frame = midFrame;
      anim.goToAndStop(midFrame, true);
    });

    const handleMouseMove = (e: MouseEvent) => {
      if (!lottieAnimRef.current || !lottieAnimRef.current.totalFrames) return;
      const ratio = Math.min(1, Math.max(0, e.clientX / window.innerWidth));
      const targetFrame = ratio * (lottieAnimRef.current.totalFrames - 1);

      gsap.to(frameState, {
        frame: targetFrame,
        duration: 0.5,
        ease: "power2.out",
        overwrite: "auto",
        onUpdate: () => {
          lottieAnimRef.current?.goToAndStop(frameState.frame, true);
        },
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      anim.destroy();
    };
  }, []);

  // GSAP Hero Entrance + Showreel Scroll Clip Reveal
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroTitleRef.current) {
        gsap.fromTo(
          heroTitleRef.current,
          { opacity: 0, y: 36, filter: "blur(6px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1.0,
            ease: "power3.out",
            delay: 0.12,
          }
        );
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        if (!showreelClipRef.current) return;
        gsap.fromTo(
          showreelClipRef.current,
          { scale: 0.72, borderRadius: "1rem" },
          {
            scale: 1,
            borderRadius: "0.75rem",
            ease: "none",
            scrollTrigger: {
              trigger: showreelClipRef.current,
              start: "top 88%",
              end: "top 20%",
              scrub: true,
            },
          }
        );
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section
        id="hero"
        ref={heroSectionRef}
        className="relative h-[36rem] md:h-[calc(100vh-5.5rem)] md:min-h-[38rem] max-h-[62rem] flex flex-col justify-end overflow-hidden pb-6 md:pb-14 lg:pb-20"
      >
        <Starfield />

        {/* Exact Halo Lab Hand Alignment: Top-anchored box with centered orb above H1 */}
        <div className="absolute inset-x-0 top-0 h-[56%] md:h-[68%] flex items-end justify-center pointer-events-none select-none overflow-hidden">
          <div
            ref={lottieRef}
            className={`hidden md:block h-[calc(100%-4.5rem)] lg:h-[calc(100%-6rem)] mt-[4.5rem] lg:mt-[6rem] ml-[4.5rem] lg:ml-[7.5rem] aspect-[630/350] transition-opacity duration-500 ${
              lottieReady ? "opacity-100" : "opacity-0"
            }`}
          />
          {!lottieReady && (
            <img
              src="/images/home-hero-hand.avif"
              alt="3D illuminated hand holding a glowing orb"
              className="hidden md:block h-[calc(100%-4.5rem)] lg:h-[calc(100%-6rem)] mt-[4.5rem] lg:mt-[6rem] ml-[4.5rem] lg:ml-[7.5rem] object-contain opacity-95"
            />
          )}
          <img
            src="/images/home-hero-hand.avif"
            alt="3D illuminated hand holding a glowing orb"
            className="md:hidden w-[26rem] max-w-none h-auto object-contain self-end translate-x-4"
          />
        </div>

        {/* Hero Headline */}
        <div className="halo-container relative z-10 mt-auto">
          <div className="flex flex-col items-center text-center">
            <h1
              ref={heroTitleRef}
              className="max-w-[60rem] text-[2.25rem] sm:text-[3.25rem] lg:text-[4.5rem] font-medium leading-[1.08] tracking-[-0.03em] text-white"
              style={{ textWrap: "balance" }}
            >
              Design &amp; tech agency helping brands{" "}
              <span className="inline-block">
                become{" "}
                <span className="font-serif-italic font-normal text-[#fdc448] tracking-[-0.01em] text-[1.08em]">
                  top 1%
                </span>
              </span>
            </h1>
          </div>
        </div>
      </section>

      {/* Team Links + Showreel Video Section */}
      <section className="relative pb-20 lg:pb-24">
        <div className="halo-container">
          {/* 3 Team Shortcuts */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 items-center mb-14 lg:px-10">
            {HERO_TEAMS.map((team, idx) => (
              <div key={team.title} className="flex items-center">
                {idx > 0 && (
                  <div className="hidden md:block w-px h-12 bg-white/30 mx-8 shrink-0" />
                )}
                <button
                  type="button"
                  onClick={() => onNavigateSection(team.target)}
                  className="group w-full flex items-center justify-between gap-4 py-2 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={team.icon}
                      alt=""
                      className="w-12 h-12 rounded-xl object-contain shrink-0 transition-transform duration-300 group-hover:scale-105"
                    />
                    <div>
                      <div className="text-lg font-medium leading-tight text-white group-hover:text-[#fdc448] transition-colors">
                        {team.title}
                      </div>
                      <div className="text-sm text-white/65 mt-1">{team.description}</div>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 overflow-hidden shrink-0">
                    <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#fdc448]" />
                  </div>
                </button>
              </div>
            ))}
          </div>

          {/* Interactive Showreel Card with Scroll Clip Reveal */}
          <div ref={showreelScopeRef} className="relative">
            <div
              ref={showreelClipRef}
              onPointerEnter={trackShowreelPointer}
              onPointerMove={trackShowreelPointer}
              onPointerLeave={clearShowreelPointer}
              className="showreel-card relative w-full h-[18rem] sm:h-[26rem] lg:h-[42rem] rounded-xl overflow-hidden bg-[#080d38] border border-white/15 shadow-2xl origin-center"
            >
              <iframe
                title="Halo Lab Showreel Background"
                aria-hidden="true"
                tabIndex={-1}
                src="https://player.vimeo.com/video/1208753242?background=1&autoplay=1&loop=1&muted=1&autopause=0"
                className="w-full h-full scale-[1.08] pointer-events-none"
                allow="autoplay; fullscreen; picture-in-picture"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#02021e]/60 via-transparent to-[#02021e]/25 pointer-events-none" />
              <button
                type="button"
                aria-label="Watch Halo Lab showreel"
                onClick={onOpenShowreel}
                className="showreel-trigger absolute inset-0 grid place-items-center cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
              >
                <span aria-hidden="true" className="showreel-play w-16 h-16 rounded-full bg-[#fdc448] text-[#02021e] flex items-center justify-center shadow-xl">
                  <Play className="w-6 h-6 fill-current ml-0.5" />
                </span>
              </button>
            </div>
            {/* Scoped to the showreel section so it never follows the viewport into other sections. */}
            <span ref={showreelCursorRef} aria-hidden="true" className="showreel-cursor">
              <span>Watch our<br />showreel</span>
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
