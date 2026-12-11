import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ORBITAL_SHOTS } from "../data/haloContent";

export default function FinalCta() {
  const wheelRef = useRef<HTMLDivElement>(null);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0.06);
  const isDraggingRef = useRef(false);
  const lastXRef = useRef(0);
  const [boosted, setBoosted] = useState(false);

  // Smooth orbital wheel rotation with interactive drag momentum
  useEffect(() => {
    let frameId = 0;
    const tick = () => {
      if (!isDraggingRef.current) {
        rotationRef.current += velocityRef.current;
        // Gently ease velocity back to ambient cruise speed
        velocityRef.current += (0.06 - velocityRef.current) * 0.03;
      }
      if (wheelRef.current) {
        wheelRef.current.style.transform = `rotate(${rotationRef.current}deg)`;
      }
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    lastXRef.current = e.clientX;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    rotationRef.current += dx * 0.18;
    velocityRef.current = dx * 0.25;
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section className="home-discuss relative text-[#02021e] overflow-hidden pt-52 pb-28 sm:pt-72 sm:pb-36 lg:pt-[28rem] lg:pb-36">
      {/* Orbital Wheel */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="absolute inset-0 flex items-end justify-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
      >
        <div className="relative w-[1180px] sm:w-[112vw] aspect-square -bottom-[68vw] sm:-bottom-[62vw] lg:-bottom-[56vw]">
          <div ref={wheelRef} className="w-full h-full will-change-transform">
            {ORBITAL_SHOTS.map((shot, idx) => {
              const angle = (360 / ORBITAL_SHOTS.length) * idx;
              return (
                <div
                  key={shot}
                  style={{
                    transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(calc(-1 * clamp(18rem, 42vw, 44rem)))`,
                  }}
                  className="absolute top-1/2 left-1/2 w-[10rem] sm:w-[13rem] lg:w-[14.75rem] h-[7.5rem] sm:h-[9.5rem] lg:h-[11rem] rounded-md overflow-hidden shadow-2xl border border-white/10 transition-transform duration-300 hover:scale-105"
                >
                  <img
                    src={shot}
                    alt={`Halo Lab portfolio showcase ${idx + 1}`}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Center CTA Copy */}
      <div className="halo-container relative z-10 pointer-events-none">
        <div className="flex flex-col items-center text-center max-w-[46rem] mx-auto">
          <div
            onMouseEnter={() => setBoosted(true)}
            onMouseLeave={() => setBoosted(false)}
            className="relative pointer-events-auto mb-5"
          >
            <h2
              className={`text-[2.125rem] sm:text-[3rem] lg:text-[3.5rem] font-semibold leading-[1.1] tracking-[-0.02em] transition-all duration-300 ${
                boosted ? "opacity-15 blur-[4px] scale-95" : "opacity-100"
              }`}
              style={{ textWrap: "balance" }}
            >
              Ready to discuss your project with&nbsp;us?
            </h2>
            <img
              src="/images/spin.gif"
              alt=""
              className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 object-contain transition-all duration-300 ${
                boosted ? "opacity-100 scale-100" : "opacity-0 scale-75"
              }`}
            />
          </div>

          <p className="text-base lg:text-lg text-[#02021e]/75 max-w-[28rem] mb-8 leading-relaxed">
            Let’s talk about how we can design, build, and grow a product that puts you in the top 1%
          </p>

          <a
            href="/contacts"
            className="pointer-events-auto inline-flex items-center gap-3 px-8 py-4 rounded-full bg-[#fdc448] text-[#02021e] text-xs sm:text-sm font-semibold uppercase tracking-[0.06em] hover:bg-white transition-colors shadow-xl cursor-pointer"
          >
            <span>GET IN TOUCH</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
