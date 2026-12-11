import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { CASE_STUDIES, CaseStudyItem, contactHref } from "../data/haloContent";
import { CaseStudyModal } from "./InteractiveModals";

export default function ProjectsPage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<CaseStudyItem | null>(null);
  const searchTerm = query.trim().toLowerCase();
  const projects = CASE_STUDIES.filter(({ name, tags, description }) =>
    [name, ...tags, description].join(" ").toLowerCase().includes(searchTerm)
  );
  return (
    <section className="halo-container projects-page">
      <h1 className="studio-heading mx-auto text-center">Explore relevant projects</h1>
      <label className="project-search">
        <Search aria-hidden="true" className="size-5" />
        <input
          type="search"
          aria-label="Search projects"
          placeholder="Search projects"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="grid gap-8 md:grid-cols-2">
        {projects.map((study) => (
          <button
            key={study.id}
            type="button"
            className="project-card group"
            onClick={() => setSelected(study)}
          >
            <img
              src={study.bgImage}
              alt=""
              className="aspect-video w-full rounded-xl object-cover"
            />
            <span className="mt-4 block text-xs uppercase tracking-wider text-white/60">
              {study.tags.join(" · ")}
            </span>
            <span className="mt-2 flex items-center justify-between gap-3 text-2xl font-medium">
              {study.name}
              <ArrowUpRight className="size-5 group-hover:text-[#fdc448]" />
            </span>
            <span className="mt-1 block text-white/75">{study.description}</span>
          </button>
        ))}
      </div>
      {!projects.length && (
        <p role="status" className="py-8 text-center">
          No projects match “{query}”.
        </p>
      )}
      {selected && (
        <CaseStudyModal
          study={selected}
          onClose={() => setSelected(null)}
          onStartSimilar={(service) => window.location.assign(contactHref(service))}
        />
      )}
    </section>
  );
}
