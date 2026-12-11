import { useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RELATED_ARTICLES } from "../data/haloContent";

gsap.registerPlugin(ScrollTrigger);

const SUCCESS_STATS = [
  {
    title: "Since 2013",
    description: "We’ve built one of the most trusted agencies",
  },
  {
    title: "120+",
    description: "Specialists in design, engineering & product management",
  },
  {
    title: "78%",
    description: "Returning clients in Europe & North America",
  },
];

export default function SuccessArticlesSection() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".success-stat-col", {
        y: 30,
        opacity: 0,
        duration: 0.75,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#success",
          start: "top 80%",
          once: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="text-white">
      {/* Success Breeds Success */}
      <section id="success" className="success-stats pt-12 lg:pt-16">
        <div className="halo-container">
          {/* Header Line */}
          <div className="flex items-center gap-6 mb-14 lg:mb-20">
            <div className="h-px flex-1 bg-white/25" />
            <div className="font-serif-italic text-[1.25rem] lg:text-[1.375rem] text-white/75 tracking-[0.02em] shrink-0">
              Success breeds success
            </div>
            <div className="h-px flex-1 bg-white/25" />
          </div>

          {/* 3-Column Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12 pb-16 border-b border-white/25">
            {SUCCESS_STATS.map((stat) => (
              <div key={stat.title} className="success-stat-col flex flex-col gap-3">
                <p className="font-serif-italic text-[3rem] lg:text-[3.75rem] leading-[1.1] tracking-[-0.02em] text-white">
                  {stat.title}
                </p>
                <p className="text-base text-white/80 leading-relaxed max-w-[15rem]">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Articles */}
      <section id="related-articles" className="related-articles" aria-labelledby="related-articles-title">
        <div className="related-articles-inner">
          <h2 id="related-articles-title">Related articles</h2>
          <ul className="related-articles-list">
            {RELATED_ARTICLES.map((article) => (
              <li key={article.href}>
                <a href={article.href} className="related-article-card">
                  <div className="related-article-meta">
                    <span>{article.category}</span>
                    <time dateTime={article.datetime}>{article.date}</time>
                  </div>
                  <h3>
                    {article.title}<span className="related-article-arrow" aria-hidden="true"><ChevronRight /></span>
                  </h3>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
