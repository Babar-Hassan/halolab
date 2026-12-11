import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AWARDS, LOVE_LETTERS } from "../data/haloContent";

export default function LoveLettersSection() {
  const [active, setActive] = useState(0);
  const total = LOVE_LETTERS.length;

  const prev = () => setActive((i) => (i - 1 + total) % total);
  const next = () => setActive((i) => (i + 1) % total);

  const getOffset = (idx: number) => {
    let diff = idx - active;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="love-letters"
      className="bg-[#02021e] py-16 lg:py-24 overflow-hidden"
    >
      <div className="halo-container">
        <div className="relative rounded-2xl bg-[#f5f5f7] text-[#02021e] pt-14 pb-10 px-4 sm:px-8 lg:px-14 overflow-hidden">
          {/* Giant Overlapping Serif Heading */}
          <div className="relative z-20 text-center pointer-events-none mb-6 lg:mb-10">
            <h2 className="font-serif-italic text-[3rem] sm:text-[4.75rem] lg:text-[6rem] leading-[0.92] tracking-[-0.03em] text-[#02021e]">
              100+ verified
              <br />
              love letters
            </h2>
          </div>

          {/* Stacked Card Stage */}
          <div className="relative h-[25rem] sm:h-[26rem] lg:h-[27rem] flex items-center justify-center">
            {LOVE_LETTERS.map((item, idx) => {
              const offset = getOffset(idx);
              const absOffset = Math.abs(offset);
              const visible = absOffset <= 2;

              let bgColor = "#ffffff";
              if (absOffset === 1) bgColor = "#becde2";
              if (absOffset === 2) bgColor = "#788faf";

              const translateX = offset * 12;
              const scale = 1 - absOffset * 0.06;
              const translateY = absOffset * 14;
              const zIndex = 10 - absOffset;

              return (
                <article
                  key={item.id}
                  onClick={() => {
                    if (offset !== 0) setActive(idx);
                  }}
                  style={{
                    backgroundColor: bgColor,
                    transform: `translateX(${translateX}%) translateY(${translateY}px) scale(${scale})`,
                    zIndex,
                    opacity: visible ? 1 : 0,
                    pointerEvents: visible ? "auto" : "none",
                  }}
                  className={`absolute w-full max-w-[44rem] rounded-xl px-6 sm:px-12 py-8 sm:py-10 shadow-xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col items-center text-center ${
                    offset !== 0 ? "cursor-pointer" : ""
                  }`}
                >
                  {/* Rating */}
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#02021e] mb-5">
                    <span>{item.rating}</span>
                    <img src="/images/icon-star.svg" alt="5 stars" className="w-4 h-4" />
                  </div>

                  {/* Quote */}
                  <blockquote className="text-lg sm:text-xl lg:text-2xl font-normal leading-[1.4] tracking-[-0.015em] text-[#02021e] mb-8 max-w-[36rem]">
                    {item.quote}
                  </blockquote>

                  {/* Author */}
                  <div className="flex items-center gap-3.5 mt-auto">
                    <img
                      src={item.avatar}
                      alt={item.author}
                      className="w-11 h-11 rounded-full object-cover border border-[#02021e]/10"
                    />
                    <div className="text-left">
                      <div className="text-sm font-semibold text-[#02021e]">
                        {item.author}
                      </div>
                      <div className="text-xs text-[#02021e]/60">{item.role}</div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Navigation Prev / Next Buttons */}
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="group absolute left-0 sm:left-2 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-[#02021e] text-white flex items-center justify-center shadow-lg hover:bg-[#3719ca] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="group absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-[#02021e] text-white flex items-center justify-center shadow-lg hover:bg-[#3719ca] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2 mt-6 mb-10">
            {LOVE_LETTERS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`View testimonial ${idx + 1} from ${item.author}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === active
                    ? "w-7 bg-[#02021e]"
                    : "w-1.5 bg-[#02021e]/25 hover:bg-[#02021e]/50"
                }`}
              />
            ))}
          </div>

          {/* Awards Strip */}
          <div className="border-t border-[#02021e]/10 pt-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center justify-items-center">
              {AWARDS.map((award) => (
                <a
                  key={award.name}
                  href={award.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-75 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center p-2"
                >
                  <img
                    src={award.image}
                    alt={award.name}
                    className="h-9 sm:h-11 w-auto object-contain"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
