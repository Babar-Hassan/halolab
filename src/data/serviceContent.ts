import type { ServiceLink } from "./haloContent";
import { FOOTER_SERVICE_CONTENT } from "./footerServiceContent";

export interface ServiceContent {
  heading: string;
  headline?: string;
  lead?: string;
  coverHero?: boolean;
  reel?: "ui-ux" | "web" | "branding" | "mobile" | "healthcare";
  card?: {
    image: string;
    video?: string;
    highlights: [value: string, description: string][];
  };
  overview: string;
  intro?: string;
  topics: [title: string, description: string][];
}

export const SERVICE_CONTENT: Record<ServiceLink["href"], ServiceContent> = {
  ...FOOTER_SERVICE_CONTENT,
  "/services/design": {
    heading: "Product Design Services",
    headline: "Delegate design to a proven top 1% team and get 2x faster result without hiring fuss",
    card: {
      image: "/images/navigation/design-showreel.webp",
      video: "https://d3vlq52qrgdnc2.cloudfront.net/Services-Showreel-1080.mp4",
      highlights: [
        ["Since 2013", "Delivering fast and flawless designs"],
        ["40+", "Cross-disciplinary designers ready to start"],
      ],
    },
    overview: "Design services to solve your most pressing tasks",
    topics: [
      ["UI/UX design", "Test how people move through your product before committing to a design."],
      ["Web and mobile design", "Give visitors a clear path on the web and build app layouts around the way people use their phones."],
      ["Branding", "Bring your positioning, visual identity, and product into one recognizable brand."],
    ],
  },
  "/services/development/product-development": {
    heading: "End-to-end product development",
    headline: "Build anything from an MVP to a scalable digital product with one design-driven team",
    lead: "Ready to turn your idea into a product that’s built to scale?",
    reel: "web",
    overview: "Where we can help with your digital product",
    topics: [
      ["Starting from an idea", "Validate the idea, prototype the key workflows, and ship an MVP people can try."],
      ["Scaling an existing product", "Add features, integrations, and infrastructure as demand grows."],
      ["Modernizing a current system", "Replace outdated technology and confusing flows while keeping the product running."],
    ],
  },
  "/technologies/webflow-development": {
    heading: "Webflow development",
    headline: "Build Custom Sites Faster Than the Competition",
    card: {
      image: "/images/navigation/webflow-hero.avif",
      highlights: [
        ["2013", "Year we started design-driven development"],
        ["60+", "Projects completed annually"],
      ],
    },
    overview: "Our Webflow expertise",
    topics: [
      ["Custom website design", "Shape the page structure, navigation, and visual design around what visitors come to do."],
      ["Webflow front-end development", "Build responsive pages, reusable CMS templates, and custom interactions in Webflow."],
      ["Support & integrations", "Connect your site to tools like Zapier, Memberstack, and Airtable, with support after launch."],
    ],
  },
  "/services/design/ui-ux-design": {
    heading: "UI/UX Design Services",
    headline: "Get a product experience strategy that guides design, development, and growth",
    lead: "Need reliable UI/UX design services for a new or existing B2B product?",
    reel: "ui-ux",
    overview: "When do you need a UI/UX design partner?",
    topics: [
      [
        "Building a new product",
        "Turn user research into testable flows before committing to development.",
      ],
      [
        "Improving an existing experience",
        "Identify the moments where customers lose their way and redesign those journeys.",
      ],
      [
        "Scaling your product",
        "Give designers and engineers patterns they can reuse as new features ship.",
      ],
    ],
  },
  "/services/design/web-design": {
    heading: "Website Design Services",
    headline: "Get a custom website that gives your brand a distinct digital presence from day one",
    lead: "Ready for a website that looks and works like no one else’s?",
    reel: "web",
    overview: "What gets in the way of a stronger website",
    topics: [
      [
        "No clear design direction",
        "The goals are there, but structure, messaging, and visual priorities still need definition.",
      ],
      [
        "The experience lacks trust",
        "Unclear messaging and inconsistent design make a website harder to understand.",
      ],
      [
        "Fast delivery creates trade-offs",
        "Speed without enough care leads to weaker UX, technical debt, and costly fixes later.",
      ],
    ],
  },
  "/services/branding": {
    heading: "Branding services",
    headline: "Build a future-proof brand that stays ahead and pays dividends for years",
    lead: "Need a brand that feels clearer, stronger, and more distinctive?",
    reel: "branding",
    overview: "When branding needs to evolve",
    topics: [
      [
        "Your offer has shifted",
        "Your product, audience, or category changed, but the brand still reflects the past.",
      ],
      [
        "The inconsistent experience",
        "Your website, product, sales materials, and marketing no longer feel like one system.",
      ],
      [
        "Growth requires alignment",
        "Different teams need shared positioning, messaging, and rules they can use.",
      ],
    ],
  },
  "/services/development/web-development": {
    heading: "Web Development Services",
    headline: "Build a fast, scalable website or web app around what your business really needs",
    lead: "Need a website or web app built by one design and dev team?",
    reel: "web",
    overview: "3 common web project blockers",
    topics: [
      [
        "Weeks of work, no MVP",
        "Scattered priorities delay launches and waste early feedback cycles.",
      ],
      ["Unreliable delivery teams", "Freelancers disappear, and internal teams stretch too thin."],
      [
        "Architecture slows growth",
        "Poor foundations make it hard to scale, update, or integrate.",
      ],
    ],
  },
  "/saas/design": {
    heading: "SaaS design services",
    headline: "Design that converts trials, reduces churn, and makes the product sell itself.",
    lead: "Need a SaaS product that drives more trial-to-paid conversions?",
    reel: "ui-ux",
    overview: "3 challenges that stall growth",
    topics: [
      ["Product mismatch", "Site and product are misaligned, so trust breaks before the sale."],
      ["Trial-to-paid gap", "Users sign up and churn before seeing the product’s value."],
      ["Feature complexity", "New features go unnoticed, and adoption remains flat."],
    ],
  },
  "/services/design/mobile-app-design": {
    heading: "Mobile App Design Services",
    headline: "Get your mobile application design concept in 5–7 days and see your app take shape",
    lead: "Need an intuitive developer-ready mobile app UI/UX design?",
    reel: "mobile",
    overview: "Why mobile products lose momentum",
    topics: [
      [
        "Limited design capacity",
        "Busy teams delay important app design work, and planned releases keep slipping.",
      ],
      [
        "Unclear UX direction",
        "The concept is promising, but flows, priorities, and user needs are not yet defined.",
      ],
      [
        "User experience friction",
        "Confusing navigation and dated interactions reduce engagement.",
      ],
    ],
  },
  "/services/design/landing-page-design": {
    heading: "Landing page design services",
    headline: "Launch your product with a tailored landing page and start seeing results in days",
    lead: "Planning a new product, campaign, or offer that needs its own page?",
    reel: "web",
    overview: "What landing pages can solve",
    topics: [
      [
        "Brand gets overlooked",
        "Custom landing page design gives your brand a clear, trusted presence.",
      ],
      [
        "Visitors lose the path",
        "Clear messaging and flow guide your audience toward the right action.",
      ],
      [
        "Product needs a launch",
        "A focused landing page explains your product and builds early interest.",
      ],
    ],
  },
  "/services/design/web-redesign": {
    heading: "Website Redesign Services",
    headline:
      "Transform your website into a better experience that drives results for your business",
    lead: "Ready for a web redesign that turns more visitors into customers?",
    reel: "web",
    overview: "When your website needs a new direction",
    topics: [
      ["Design for growth", "Make your website reflect the quality and ambition of your business."],
      ["A clearer product story", "Help visitors understand your value through sharper messaging."],
      [
        "A smoother path to conversion",
        "Clear navigation and focused journeys reduce visitor drop-off.",
      ],
    ],
  },
  "/services/branding/rebranding": {
    heading: "Rebranding Services",
    headline: "Your next brand chapter, built on what already works and where you’re heading next",
    lead: "Need a rebrand that keeps your strengths and moves you forward?",
    reel: "branding",
    overview: "When your brand no longer fits the business",
    topics: [
      [
        "Outgrown identity",
        "The business has evolved, but its identity still reflects an earlier stage.",
      ],
      [
        "Loss of recognition",
        "An unstructured refresh can weaken the recognition and trust you already built.",
      ],
      ["Slow execution", "A fragmented rebrand delays launches and blocks go-to-market plans."],
    ],
  },
  "/services/design/design-system": {
    heading: "Design system services",
    headline: "Establish a unified design foundation that supports your team’s growth.",
    lead: "Need one system your designers and engineers can both work from?",
    reel: "ui-ux",
    overview: "3 challenges that stall growth",
    topics: [
      [
        "Design-to-dev friction",
        "Each release, engineers redo work that designers have already solved.",
      ],
      ["Scattered components", "Without a shared library, designers rebuild the same UI patterns."],
      ["Growing design debt", "Components pile up as debt without one governed system."],
    ],
  },
  "/services/design/ui-ux-design-audit": {
    heading: "UX Audit Services",
    headline: "Find what’s costing you users and fix the issues in the right order, by impact",
    lead: "Need to know why users drop off before your next release?",
    reel: "ui-ux",
    overview: "Where product UX breaks down",
    topics: [
      ["Key journeys create friction", "Confusing flows make users abandon important actions."],
      [
        "Inconsistent UX at scale",
        "New features introduce patterns that no longer feel consistent.",
      ],
      ["No clear redesign plan", "You know the UX needs work, but not which fixes matter most."],
    ],
  },
  "/services/ai/ai-integration": {
    heading: "AI integration services",
    headline: "Make your existing products smarter with practical AI your users will actually use",
    lead: "Not sure where AI integration fits in your product?",
    reel: "web",
    overview: "When AI integration gets stuck",
    topics: [
      [
        "Legacy systems block AI",
        "Old CRMs and ERPs leave AI no clean way in. We connect it via APIs.",
      ],
      ["Data not ready for AI", "Scattered, messy data makes AI answers unreliable."],
      ["AI features nobody uses", "Design AI around the workflows your team already uses."],
    ],
  },
  "/services/development/mobile-app-development": {
    heading: "Mobile App Development",
    headline: "Take your mobile app from concept to launch, focused on user needs at every step",
    lead: "Need custom mobile app development built around your users?",
    reel: "mobile",
    overview: "What can hold your mobile app back",
    topics: [
      [
        "Slow apps lose users",
        "Slow screens and unstable interactions make users less likely to return.",
      ],
      [
        "Device-specific issues",
        "Screen sizes, hardware, and OS versions can expose unexpected problems.",
      ],
      [
        "Updates introduce bugs",
        "Platform changes can break features, integrations, or layouts over time.",
      ],
    ],
  },
  "/services/development/mvp-development": {
    heading: "MVP Development Services",
    headline: "Launch your MVP in about 3 months, validate your idea, and build for what’s next",
    lead: "Need MVP development to prove your idea is ready to grow?",
    reel: "web",
    overview: "When an MVP is the right move",
    topics: [
      [
        "The idea is still an assumption",
        "You need something real users can try before committing to a full product.",
      ],
      [
        "An oversized first version",
        "Features keep piling up. A sharper scope puts the core experience first.",
      ],
      [
        "An unproven business case",
        "Feedback, traction, and usage data support your next product decision.",
      ],
    ],
  },
  "/services/development/software-product-development": {
    heading: "Software Product Development",
    headline:
      "Build, launch, and evolve your software product with one team, from concept to launch",
    lead: "Have a product idea that needs strategy, design, and engineering?",
    reel: "web",
    overview: "What slows product development down",
    topics: [
      [
        "Roadmap lacks focus",
        "Competing priorities make it difficult to decide what to build first and why.",
      ],
      [
        "Technical limits slow progress",
        "Legacy decisions and new integrations complicate every release.",
      ],
      [
        "Team is stretched too thin",
        "Critical product work competes for limited design, engineering, and QA resources.",
      ],
    ],
  },
  "/services/development/cms-development": {
    heading: "CMS Development Services",
    headline: "Give your marketing team more control over content, with less developer support",
    lead: "Need a website your content team can update on its own?",
    reel: "web",
    overview: "Signs your CMS has become a bottleneck",
    topics: [
      [
        "Editors can’t move on their own",
        "Routine updates still depend on developers, turning publishing into a queue.",
      ],
      [
        "Growth strains the system",
        "New content types, markets, and integrations add friction instead of flexibility.",
      ],
      [
        "Small changes, big effort",
        "Legacy code and workarounds make even straightforward improvements difficult.",
      ],
    ],
  },
  "/services/development/cloud-app-development": {
    heading: "Cloud app development services",
    headline: "Build a cloud app that stays fast and reliable as your user base keeps growing",
    lead: "Need an app that feels responsive, stable, and simple to manage?",
    reel: "web",
    overview: "When cloud setup slows growth",
    topics: [
      [
        "Infrastructure came late",
        "Cloud configuration was added after the build, so scaling was never designed in.",
      ],
      [
        "Production is hard to see",
        "Without monitoring or alerts, users report issues before your team sees them.",
      ],
      [
        "Releases are still manual",
        "The team deploys by hand, without an automated pipeline or rollback.",
      ],
    ],
  },
  "/services/development/api-development": {
    heading: "API development services",
    headline: "Build an API that stays easy to integrate as your product and teams grow",
    lead: "Need an API your frontend, mobile, and partner teams can trust?",
    reel: "web",
    overview: "When your API slows growth",
    topics: [
      [
        "The contract comes late",
        "Contract gaps surface during integration, so frontend and mobile teams rebuild.",
      ],
      [
        "Endpoints have no docs",
        "With no API docs, every consumer has to work out how each endpoint behaves.",
      ],
      [
        "Changes break integrations",
        "Breaking changes go out without notice, and integrations fail across the board.",
      ],
    ],
  },
  "/services/product-discovery": {
    coverHero: true,
    heading: "Product discovery services",
    headline: "Build what users actually need. Not what you assumed they needed.",
    overview: "3 main challenges holding back your growth",
    topics: [
      [
        "Building the wrong thing",
        "Research the problem with users before spending the build budget.",
      ],
      [
        "Misaligned stakeholder scope",
        "Agree on the outcome, constraints, and scope before delivery begins.",
      ],
      [
        "Opinions driving priorities",
        "Use evidence to choose which ideas make it into the first release.",
      ],
    ],
  },
  "/healthcare": {
    heading: "Healthcare Digital Product Development Services",
    headline:
      "We build design-driven healthcare products — from end-to-end delivery to specialized design or development.",
    overview: "What stalls healthcare digital initiatives",
    topics: [
      [
        "Expertise gaps at key stages",
        "Missing design or development capabilities can slow product progress.",
      ],
      ["No clear ownership", "Multiple vendors create handoffs, delays, and extra coordination."],
      ["Delivery complexity", "Clinical, legacy, and regulatory needs extend timelines and scope."],
    ],
  },
};
