import { useState } from "react";
import { Search } from "lucide-react";
import groups from "../data/faq.json";
import { usePagePosition } from "../usePagePosition";
import DestinationLayout from "./DestinationLayout";
import Starfield from "./Starfield";
import "./footerPages.css";

export default function FaqPage() {
  const anchor = window.location.hash.slice(1);
  const [category, setCategory] = useState(() =>
    (groups.find(({ items }) => items.some(({ id }) => id === anchor)) ?? groups[0]).category
  );
  const [query, setQuery] = useState("");
  usePagePosition();

  const term = query.trim().toLowerCase();
  const visible = term
    ? groups.map(group => ({ ...group, items: group.items.filter(({ question, answer }) =>
        `${question} ${answer.replace(/<[^>]+>/g, " ")}`.toLowerCase().includes(term)
      ) })).filter(group => group.items.length > 0)
    : groups.filter(group => group.category === category);

  return (
    <DestinationLayout title="FAQ">
      <div className="footer-info-page">
        <section className="footer-info-hero">
          <Starfield />
          <div className="halo-container relative">
            <h1>Everything you want to know about working with Halo Lab</h1>
            <label className="project-search">
              <Search aria-hidden="true" />
              <span className="sr-only">Search questions and answers</span>
              <input type="search" placeholder="What would you like to know?" value={query} onChange={e => setQuery(e.target.value)} />
            </label>
          </div>
        </section>
        <div className="halo-container pb-20">
          <nav aria-label="FAQ categories" className="flex flex-wrap justify-center gap-2 pb-8">
            {groups.map(group => (
              <button type="button" key={group.category} className="faq-category" aria-pressed={!term && category === group.category}
                onClick={() => { setCategory(group.category); setQuery(""); }}>
                {group.category}
              </button>
            ))}
          </nav>
          <div className="mx-auto max-w-4xl space-y-6">
            {visible.map(group => (
              <section key={group.category} aria-label={group.category} className="space-y-2">
                {term && <h2 className="text-xl font-medium">{group.category}</h2>}
                {group.items.map(({ id, question, answer }) => (
                  <details key={id} id={id} className="faq-question" open={id === anchor || undefined}>
                    <summary>{question}</summary>
                    <div className="faq-answer" dangerouslySetInnerHTML={{ __html: answer }} />
                  </details>
                ))}
              </section>
            ))}
            {!visible.length && <p role="status" className="text-center text-xl">No answers found. Try another search.</p>}
          </div>
        </div>
      </div>
    </DestinationLayout>
  );
}
