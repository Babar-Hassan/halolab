import { useState } from "react";
import { ArrowUpRight, BookOpen, Play } from "lucide-react";
import { contactHref, HEALTHCARE, HOME_SERVICE_GROUPS, ServiceLink } from "../data/haloContent";
import { SERVICE_CONTENT, ServiceContent } from "../data/serviceContent";
import Starfield from "./Starfield";
import TrustedClients from "./TrustedClients";

const groups: Record<string, string> = {
  design: "Design",
  development: "Development",
  branding: "Branding",
};
const videos = { "ui-ux": "1250045064", mobile: "1250042298", branding: "1253601230", healthcare: "1251618428" };

function ServiceReel({
  reel,
  heading,
}: {
  reel: NonNullable<ServiceContent["reel"]>;
  heading: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="service-reel">
      {playing ? (
        reel === "web" ? (
          <video
            controls
            autoPlay
            playsInline
            aria-label={`${heading} showreel`}
            src="https://d3vlq52qrgdnc2.cloudfront.net/UIUX-Showreel.mp4"
          />
        ) : (
          <iframe
            title={`${heading} showreel`}
            src={`https://player.vimeo.com/video/${videos[reel]}?autoplay=1`}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        )
      ) : (
        <button
          type="button"
          aria-label={`Watch the ${heading} showreel`}
          onClick={() => setPlaying(true)}
        >
          <img src={`/images/navigation/${reel}-showreel.avif`} alt="" />
          <span>
            <Play fill="currentColor" className="size-5" /> Watch our showreel
          </span>
        </button>
      )}
    </div>
  );
}

function Breadcrumb({ group }: { group?: string }) {
  return (
    <nav aria-label="Breadcrumb" className="destination-breadcrumb">
      <a href="/">Home</a>
      {group && (
        <>
          <span aria-hidden="true">/</span>
          {group}
        </>
      )}
    </nav>
  );
}

function ServiceHero({ link, content }: { link: ServiceLink; content: ServiceContent }) {
  const destination = contactHref(link.title);

  if (content.card) {
    const { image, video, highlights } = content.card;
    return (
      <section className="bg-[#02021e] pt-28 pb-12 lg:pt-36 lg:pb-20">
        <div className="halo-container">
          <Breadcrumb />
          <div className="service-hero-card">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                {content.headline && <p className="mb-4 text-base uppercase tracking-wide">{content.heading}</p>}
                <h1 className="max-w-[20ch] text-[2.5rem] font-medium leading-[1.08] tracking-tight lg:text-[4.5rem]">
                  {content.headline ?? content.heading}
                </h1>
              </div>
              {video ? (
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={image}
                  src={video}
                  aria-label={`${content.heading} showreel`}
                  className="aspect-square w-36 self-center rounded-2xl object-cover sm:w-44 lg:w-[18.5rem]"
                />
              ) : (
                <img src={image} alt="" className="w-36 self-center object-contain sm:w-44 lg:w-[21.875rem]" />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/30 pt-6">
              <ul className="flex flex-wrap gap-x-10 gap-y-4">
                {highlights.map(([value, description]) => (
                  <li key={value} className="flex items-center gap-3">
                    <strong className="text-2xl font-medium lg:text-4xl">{value}</strong>
                    <span className="max-w-[13rem] leading-tight">{description}</span>
                  </li>
                ))}
              </ul>
              <a href={destination} className="destination-button">Book a call</a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (link.href === HEALTHCARE.href) {
    return (
      <section className="healthcare-hero">
        <div className="halo-container healthcare-hero-grid">
          <div>
            <h1>{content.heading}</h1>
            <p>{content.headline}</p>
            <div className="flex flex-wrap gap-4">
              <a className="destination-button" href={destination}>
                Submit your request
              </a>
              <a className="destination-button secondary" href="/projects">
                View case studies <BookOpen className="size-4" />
              </a>
            </div>
          </div>
          <div className="healthcare-art">
            <img
              src="/images/navigation/healthcare-heart.avif"
              alt=""
              className="healthcare-heart"
            />
            <div className="healthcare-badges">
              {["hipaa.avif", "fda.avif", "mdr.svg", "gdpr.avif"].map((file) => (
                <img
                  key={file}
                  src={`/images/navigation/compliance-${file}`}
                  alt={file.split(".")[0].toUpperCase()}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  const healthService = content.reel === "healthcare";
  const heroClass = content.coverHero ? "service-cover-hero" : "service-hero";
  const standardHero = !content.coverHero && !healthService;
  const [, , parent, slug] = link.href.split("/");
  return (
    <section className={`${heroClass}${healthService ? " health-service-hero" : ""}`}>
      {standardHero && <Starfield />}
      <div className="halo-container relative">
        {!healthService && <Breadcrumb group={slug ? groups[parent] : undefined} />}
        <div className="service-heading-row">
          <div>
            <h1>{content.heading}</h1>
            <h2>{content.headline}</h2>
          </div>
          <div className="service-aside">
            {content.lead && <p>{content.lead}</p>}
            <div className="flex items-center">
              {standardHero && (
                <div className="service-avatars" aria-hidden="true">
                  <img src="/images/navigation/advisor-1.avif" alt="" />
                  <img src="/images/navigation/advisor-2.avif" alt="" />
                </div>
              )}
              <a href={destination} className="destination-button">
                {content.coverHero ? "Book a call" : "Discuss project"}
              </a>
            </div>
          </div>
        </div>
        {content.reel && <ServiceReel reel={content.reel} heading={content.heading} />}
      </div>
    </section>
  );
}

export default function ServicePage({ link }: { link: ServiceLink }) {
  const content = SERVICE_CONTENT[link.href];
  const group = HOME_SERVICE_GROUPS.find((item) => item.href === link.href);
  return (
    <>
      <div className="service-intro">
        <ServiceHero link={link} content={content} />
        {link.href !== HEALTHCARE.href && <TrustedClients />}
      </div>
      <section className="service-overview">
        <div className="halo-container">
          <h2>{content.overview}</h2>
          {content.intro && <p className="mb-10 max-w-3xl text-lg sm:text-xl">{content.intro}</p>}
          <div className="service-topics">
            {content.topics.map(([title, description], index) => (
              <article key={title}>
                <span className="font-serif-italic" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
          {group && (
            <nav aria-label={`${group.title} services`} className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              {group.services.map((service) => (
                <a key={service.href} href={service.href} className="inline-flex items-center gap-1 font-medium hover:underline">
                  {service.title} <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              ))}
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
