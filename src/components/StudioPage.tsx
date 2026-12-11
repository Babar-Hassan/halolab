import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy, MapPin, Star } from "lucide-react";
import {
  contactHref,
  OPEN_SOURCE_PROJECTS,
  RELATED_ARTICLES,
  STUDIO_HIGHLIGHTS,
  StudioPageKey,
} from "../data/haloContent";
import Starfield from "./Starfield";
import { usePagePosition } from "../usePagePosition";

const CALC_SCOPES = [
  { id: "UI/UX Design", label: "UI/UX Design", baseCost: 18000, weeks: 5 },
  { id: "Web Design", label: "Web Design & Webflow", baseCost: 16000, weeks: 4 },
  { id: "Branding", label: "Branding & Identity", baseCost: 14000, weeks: 4 },
  { id: "Web Development", label: "Full-Stack / MVP", baseCost: 34000, weeks: 8 },
];

const CALC_TIERS = [
  { id: "starter", label: "Startup MVP", multiplier: 1, weeksAdd: 0 },
  { id: "growth", label: "Growth Product", multiplier: 1.45, weeksAdd: 3 },
  { id: "enterprise", label: "Enterprise Scale", multiplier: 2.0, weeksAdd: 6 },
];

function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <Starfield />
        <div className="relative">
          <p className="mb-4 uppercase tracking-widest text-white/70">Halo Lab</p>
          <h1>We believe design is your strongest differentiator</h1>
        </div>
      </section>
      <div className="halo-container studio-content space-y-8">
        <div className="space-y-3 max-w-2xl">
          <div className="font-serif-italic text-xl text-[#fdc448]">Crafted by humans</div>
          <h2 className="text-3xl sm:text-4xl font-semibold leading-tight tracking-tight">
            A design &amp; tech agency helping ambitious brands reach the top 1%
          </h2>
          <p className="text-sm sm:text-base text-white/75 leading-relaxed">
            Since 2013, Halo Lab has paired senior product strategists, brand designers, and
            full-stack engineers to transform early concepts and scaling platforms into
            category-defining digital products.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-white/12 py-6">
          {STUDIO_HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <div className="font-serif-italic text-3xl sm:text-4xl text-[#fdc448] tabular-nums">
                {item.value}
              </div>
              <div className="text-xs text-white/65 mt-1">{item.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#fdc448]">
              <MapPin className="w-3.5 h-3.5" />
              <span>European Hub</span>
            </div>
            <div className="text-base font-medium">Warsaw &amp; Krakow, Poland</div>
            <p className="text-xs text-white/65">
              Core product design, motion craft, Webflow engineering, and platform architecture
              teams.
            </p>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 p-5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#fdc448]">
              <MapPin className="w-3.5 h-3.5" />
              <span>North America</span>
            </div>
            <div className="text-base font-medium">Boston &amp; Miami, USA</div>
            <p className="text-xs text-white/65">
              Product strategy, enterprise discovery workshops, and dedicated client partnerships.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="text-xs text-white/55">
            78% of Halo Lab clients return for ongoing product expansion.
          </div>
          <a
            href={contactHref("UI/UX Design")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#fdc448] text-[#02021e] text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
          >
            <span>Work with our studio</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </>
  );
}

function BlogPage() {
  usePagePosition();
  const [blogFilter, setBlogFilter] = useState(() => {
    const category = new URLSearchParams(window.location.search).get("category");
    return category && RELATED_ARTICLES.some((item) => item.category === category) ? category : "All";
  });
  const filteredArticles =
    blogFilter === "All"
      ? RELATED_ARTICLES
      : RELATED_ARTICLES.filter((item) => item.category === blogFilter);

  function selectCategory(category: string) {
    const url = new URL(window.location.href);
    if (category === "All") url.searchParams.delete("category");
    else url.searchParams.set("category", category);
    window.history.replaceState(window.history.state, "", url);
    setBlogFilter(category);
  }

  return (
    <section className="blog-index" aria-labelledby="blog-heading">
      <div className="halo-container studio-content space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="font-serif-italic text-xl text-white/80">Insights &amp; research</div>
            <h1 id="blog-heading" className="studio-heading">Insights to build and scale your digital product</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {["All", "Industries", "Development"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectCategory(cat)}
                aria-pressed={blogFilter === cat}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  blogFilter === cat
                    ? "bg-white border-white text-[#104491]"
                    : "bg-transparent border-white/35 text-white hover:border-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredArticles.map((article) => (
            <a
              key={article.href}
              href={article.href}
              className="blog-index-card group rounded-xl border border-white/20 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                  <span className="uppercase tracking-wider font-medium">{article.category}</span>
                  <span><time dateTime={article.datetime}>{article.date}</time> · {article.readTime}</span>
                </div>
                <h2 className="text-lg font-medium leading-snug text-white">{article.title}</h2>
                <p className="text-sm text-white/85 line-clamp-2 leading-relaxed">{article.summary}</p>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/80 group-hover:text-white">
                <span>Read article</span>
                <ArrowRight aria-hidden="true" className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function CalculatorPage() {
  const [selectedScopes, setSelectedScopes] = useState(["UI/UX Design", "Web Development"]);
  const [tier, setTier] = useState("growth");
  const [accelerated, setAccelerated] = useState(false);
  const [aiAddon, setAiAddon] = useState(true);

  function toggleScope(id: string) {
    setSelectedScopes((previous) => {
      if (!previous.includes(id)) return [...previous, id];
      return previous.length > 1 ? previous.filter((item) => item !== id) : previous;
    });
  }

  const chosenTier = CALC_TIERS.find((item) => item.id === tier) ?? CALC_TIERS[1];
  const scopes = CALC_SCOPES.filter((scope) => selectedScopes.includes(scope.id));
  const baseTotal = scopes.reduce((sum, scope) => sum + scope.baseCost, 0);
  const totalWeeksRaw =
    Math.max(4, ...scopes.map((scope) => scope.weeks)) +
    chosenTier.weeksAdd +
    (scopes.length > 2 ? 2 : 0);
  const estimatedMin =
    Math.round(
      ((baseTotal * chosenTier.multiplier + (aiAddon ? 8500 : 0)) * (accelerated ? 1.2 : 1)) / 1000
    ) * 1000;
  const estimatedMax = Math.round((estimatedMin * 1.25) / 1000) * 1000;
  const finalWeeks = accelerated ? Math.max(3, Math.round(totalWeeksRaw * 0.72)) : totalWeeksRaw;

  return (
    <div className="halo-container studio-content space-y-6">
      <div>
        <div className="font-serif-italic text-xl text-[#fdc448]">
          Scope &amp; timeline estimator
        </div>
        <h1 className="studio-heading">Project Cost Calculator</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          <div>
            <div className="text-xs uppercase tracking-wider text-white/55 mb-2.5">
              1. Select needed disciplines
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CALC_SCOPES.map((sc) => {
                const active = selectedScopes.includes(sc.id);
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => toggleScope(sc.id)}
                    aria-pressed={active}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-[#3719ca]/35 border-[#7057d6] text-white"
                        : "bg-white/5 border-white/15 text-white/75 hover:border-white/35"
                    }`}
                  >
                    <div className="text-sm font-medium">{sc.label}</div>
                    <div className="text-xs text-white/55 mt-0.5">From ${sc.baseCost / 1000}k</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs uppercase tracking-wider text-white/55 mb-2.5">
              2. Product stage &amp; complexity
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {CALC_TIERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTier(t.id)}
                  aria-pressed={tier === t.id}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    tier === t.id
                      ? "bg-white text-[#02021e] border-white"
                      : "bg-white/5 border-white/15 text-white/75 hover:border-white/35"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setAiAddon((v) => !v)}
              aria-pressed={aiAddon}
              className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                aiAddon
                  ? "bg-[#fdc448]/20 border-[#fdc448] text-[#fdc448]"
                  : "bg-white/5 border-white/15 text-white/70"
              }`}
            >
              {aiAddon ? "✓ " : "+ "}AI Workflows &amp; Copilots
            </button>
            <button
              type="button"
              onClick={() => setAccelerated((v) => !v)}
              aria-pressed={accelerated}
              className={`px-4 py-2 rounded-full border text-xs font-medium transition-colors cursor-pointer ${
                accelerated
                  ? "bg-[#fdc448]/20 border-[#fdc448] text-[#fdc448]"
                  : "bg-white/5 border-white/15 text-white/70"
              }`}
            >
              {accelerated ? "✓ " : "+ "}Accelerated Launch Squad
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl bg-[#02021e] border border-white/15 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="text-xs uppercase tracking-wider text-white/55">
              Estimated Investment
            </div>
            <div className="font-serif-italic text-4xl sm:text-5xl text-[#fdc448] tabular-nums">
              ${estimatedMin / 1000}k – ${estimatedMax / 1000}k
            </div>
            <div className="text-sm text-white/80">
              Estimated delivery:{" "}
              <span className="font-semibold text-white">~{finalWeeks} weeks</span>
            </div>
            <p className="text-xs text-white/55 leading-relaxed">
              Includes dedicated PM, senior product designers, weekly milestone demos, and full IP
              ownership upon completion.
            </p>
          </div>

          <a
            href={contactHref(selectedScopes[0])}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#fdc448] text-[#02021e] text-xs font-semibold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer"
          >
            <span>Lock Estimate &amp; Discuss</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </div>
  );
}

function OpenSourcePage() {
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  useEffect(() => {
    if (!copiedCmd) return;
    const timer = window.setTimeout(() => setCopiedCmd(null), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedCmd]);

  async function handleCopy(cmd: string) {
    if (!navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmd(cmd);
    } catch {
      setCopiedCmd(null);
    }
  }

  return (
    <div className="halo-container studio-content space-y-6">
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <div className="flex flex-col items-start justify-between gap-5 rounded-xl border border-white/30 p-8">
          <h1 className="studio-heading">Open source CODE</h1>
          <a
            className="destination-button"
            href="https://github.com/Halo-Lab"
            target="_blank"
            rel="noreferrer"
          >
            Go to GitHub <ArrowRight className="size-4" />
          </a>
        </div>
        <img
          src="/images/navigation/opensource.avif"
          alt=""
          className="aspect-[4/3] size-full rounded-xl object-cover"
        />
      </div>
      <div>
        <div className="font-serif-italic text-xl text-[#fdc448]">Built for the community</div>
        <h2 className="max-w-2xl text-2xl sm:text-3xl font-semibold tracking-tight">
          Experience the power of collaboration with our open-source code projects
        </h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {OPEN_SOURCE_PROJECTS.map((repo) => {
          const isCopied = copiedCmd === repo.installCmd;
          return (
            <div
              key={repo.name}
              className="rounded-xl bg-white/5 border border-white/10 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-[#fdc448] font-medium">
                    {repo.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-white/70 tabular-nums">
                    <Star className="w-3.5 h-3.5 text-[#fdc448]" />
                    {repo.stars}
                  </span>
                </div>
                <div className="text-base font-semibold text-white">{repo.name}</div>
                <p className="text-xs text-white/65 leading-relaxed">{repo.description}</p>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(repo.installCmd)}
                className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#02021e] border border-white/12 text-xs text-white/80 hover:border-white/35 transition-colors cursor-pointer"
              >
                <span className="truncate font-mono">{repo.installCmd}</span>
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-[#29b284] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-white/55 shrink-0" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const studioPages = {
  about: AboutPage,
  blog: BlogPage,
  calculator: CalculatorPage,
  opensource: OpenSourcePage,
};

export default function StudioPage({ page }: { page: StudioPageKey }) {
  const Page = studioPages[page];
  return <Page />;
}
