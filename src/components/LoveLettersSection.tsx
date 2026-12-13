import { useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AWARDS, LOVE_LETTERS } from "../data/haloContent";
import "./loveLetters.css";

const total = LOVE_LETTERS.length;
const firstReview = Math.max(0, LOVE_LETTERS.findIndex((review) => review.id === "marshall"));

export default function LoveLettersSection() {
  const [active, setActive] = useState(firstReview);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const move = (step: number) => setActive((index) => (index + step + total) % total);

  function finishSwipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }

  return (
    <section id="love-letters" className="love-letters" aria-labelledby="love-letters-title" aria-roledescription="carousel">
      <div className="love-letters__deck">
        <h2 id="love-letters-title" className="love-letters__heading font-serif-italic">
          100+ verified<br />love letters
        </h2>

        <div
          className="love-letters__slides"
          onTouchStart={({ touches }) => {
            touchStart.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
          }}
          onTouchEnd={finishSwipe}
          onTouchCancel={() => { touchStart.current = null; }}
        >
          {LOVE_LETTERS.map((review, index) => {
            const forward = (index - active + total) % total;
            const offset = forward > total / 2 ? forward - total : forward;

            return (
              <figure
                key={review.id}
                className="love-letters__slide"
                data-offset={offset}
                aria-hidden={offset !== 0}
                onClick={offset !== 0 ? () => setActive(index) : undefined}
              >
                <div className="love-letters__rating">
                  <span>{review.rating}<span className="sr-only"> out of 5</span></span>
                  <span className="love-letters__stars" aria-hidden="true">
                    {Array.from({ length: 5 }, (_, star) => (
                      <img key={star} src="/images/icon-star.svg" width="16" height="16" alt="" />
                    ))}
                  </span>
                </div>
                <blockquote className="love-letters__quote">{review.quote}</blockquote>
                <figcaption className="love-letters__author">
                  <img src={review.avatar} width="56" height="56" loading="lazy" alt="" />
                  <div>
                    <div className="love-letters__name">{review.author}</div>
                    <div className="love-letters__role">{review.role}</div>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="love-letters__arrows">
          <button type="button" onClick={() => move(-1)} aria-label="Previous testimonial"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next testimonial"><ChevronRight aria-hidden="true" /></button>
        </div>

        <div className="love-letters__awards">
          {AWARDS.map((award) => (
            <a key={award.name} href={award.href} target="_blank" rel="noopener noreferrer">
              <img src={award.image} alt={award.name} loading="lazy" />
            </a>
          ))}
        </div>
      </div>

      <div className="love-letters__pagination">
        {LOVE_LETTERS.map((review, index) => (
          <button
            key={review.id}
            type="button"
            aria-label={`View testimonial ${index + 1} from ${review.author}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => setActive(index)}
          />
        ))}
      </div>
      <p className="sr-only" role="status">Review {active + 1} of {total}: {LOVE_LETTERS[active].author}</p>
    </section>
  );
}
