import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import reviews from "../data/reviews.json";
import DestinationLayout from "./DestinationLayout";
import Starfield from "./Starfield";
import "./footerPages.css";

const ratings = [
  { name: "Clutch", score: "4.9", count: 100, href: "https://clutch.co/profile/halo-lab#reviews" },
  { name: "Trustpilot", score: "4.2", count: 7, href: "https://www.trustpilot.com/review/halo-lab.com" },
  { name: "DesignRush", score: "4.9", count: 31, href: "https://www.designrush.com/agency/profile/halo-lab#reviews" },
];

const filterOptions = {
  services: [...new Set(reviews.flatMap(review => review.services))].sort(),
  industries: [...new Set(reviews.map(review => review.industry))].sort(),
  solutions: [...new Set(reviews.flatMap(review => review.solutions))].sort(),
};

export default function ReviewsPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ services: "", industries: "", solutions: "" });
  const [limit, setLimit] = useState(12);
  const term = search.trim().toLowerCase();
  const matches = reviews.filter(review =>
    (!filters.services || review.services.includes(filters.services)) &&
    (!filters.industries || review.industry === filters.industries) &&
    (!filters.solutions || review.solutions.includes(filters.solutions)) &&
    `${review.company} ${review.author} ${review.role} ${review.services.join(" ")} ${review.quote}`.toLowerCase().includes(term)
  );

  return (
    <DestinationLayout title="Client Reviews">
      <div className="footer-info-page">
        <section className="footer-info-hero reviews-intro">
          <Starfield />
          <div className="halo-container relative">
            <h1>Above and beyond. <em className="font-serif-italic">In our clients’ words.</em></h1>
            <div className="mt-10 flex flex-wrap justify-center gap-x-10 gap-y-4">
              {ratings.map(({ name, score, count, href }) => (
                <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  <strong className="block text-xl">{name} <span className="text-[#fdc448]">{score} ★</span></strong>
                  <span className="text-sm">{count} reviews on {name}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section className="halo-container pb-20" aria-label="Client reviews">
          <label className="project-search">
            <Search aria-hidden="true" />
            <span className="sr-only">Search reviews</span>
            <input type="search" placeholder="Search company, author or service" value={search}
              onChange={e => { setSearch(e.target.value); setLimit(12); }} />
          </label>
          <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
            {Object.entries(filterOptions).map(([name, options]) => (
              <label key={name}>
                <span className="sr-only">Filter by {name}</span>
                <select className="rounded-full bg-white px-4 py-2 text-[#02021e]" value={filters[name as keyof typeof filters]}
                  onChange={e => { setFilters({ ...filters, [name]: e.target.value }); setLimit(12); }}>
                  <option value="">All {name}</option>
                  {options.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
            ))}
            {(search || Object.values(filters).some(Boolean)) && (
              <button type="button" className="underline" onClick={() => { setSearch(""); setFilters({ services: "", industries: "", solutions: "" }); setLimit(12); }}>
                Clear all filters
              </button>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, limit).map(review => (
              <article key={`${review.href}-${review.author}`} className="client-review">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-xl font-medium">{review.company}</h2>
                  <span className="text-sm">★ {review.rating} on {review.platform}</span>
                </div>
                <blockquote className="my-6 text-lg leading-snug">{review.quote}</blockquote>
                <p className="mt-auto font-medium">{review.author}</p>
                <p className="text-sm opacity-70">{review.role}</p>
                <a href={review.href} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1 self-start underline">
                  Read full review <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              </article>
            ))}
          </div>
          {matches.length === 0 && <p role="status" className="text-center text-xl">No reviews match your search.</p>}
          {matches.length > limit && (
            <div className="mt-8 text-center"><button type="button" className="destination-button" onClick={() => setLimit(limit + 12)}>Show more reviews</button></div>
          )}
        </section>
      </div>
    </DestinationLayout>
  );
}
