import { FOOTER_DIRECTORY_LINKS } from "./footerLinks.ts";

export interface CaseStudyItem {
  id: string;
  name: string;
  tags: string[];
  description: string;
  bgImage: string;
  vimeoUrl: string;
  accentColor: string;
  metrics: { label: string; value: string }[];
  challenge: string;
  solution: string;
  deliverables: string[];
  timeline: string;
  clientLocation: string;
}

export interface ReasonItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface ReviewItem {
  id: string;
  rating: string;
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

export const STUDIO_LINKS = [
  { key: "about", title: "About us", href: "/about-us" },
  { key: "blog", title: "Our blog", href: "/blog" },
  { key: "calculator", title: "Calculator", href: "/pricing" },
  { key: "opensource", title: "Open source", href: "/opensource" },
] as const;
export type StudioPageKey = (typeof STUDIO_LINKS)[number]["key"];

export interface OpenSourceItem {
  name: string;
  category: string;
  description: string;
  installCmd: string;
  stars: string;
}

export interface ArticleItem {
  href: `/blog/${string}`;
  category: string;
  date: string;
  datetime: string;
  updated?: string;
  title: string;
  readTime: string;
  summary: string;
  preview: string;
  author: { name: string; role: string; photo: string };
}

export const CORE_DEPARTMENTS = [
  {
    title: "UX/UI Design",
    description: "User-led product design for long-term growth",
    icon: "/images/header/product-design-ico.svg",
    href: "/services/design/ui-ux-design",
  },
  {
    title: "Web design",
    description: "End-to-end websites, from design to launch",
    icon: "/images/header/web-design-ico.svg",
    href: "/services/design/web-design",
  },
  {
    title: "Branding",
    description: "Strategy + identity for ambitious digital-first brands",
    icon: "/images/header/branding-ico.svg",
    href: "/services/branding",
  },
  {
    title: "Web Development",
    description: "From MVPs to scalable, robust digital products",
    icon: "/images/header/web-development-ico.svg",
    href: "/services/development/web-development",
  },
] as const;

export const SERVICE_GROUPS = [
  {
    title: "Design",
    links: [
      { title: "SaaS Design", href: "/saas/design" },
      { title: "Mobile App Design", href: "/services/design/mobile-app-design" },
      { title: "Landing Page Design", href: "/services/design/landing-page-design" },
      { title: "Website Redesign", href: "/services/design/web-redesign" },
      { title: "Rebranding", href: "/services/branding/rebranding" },
      { title: "Design Systems", href: "/services/design/design-system" },
      { title: "UX Audit", href: "/services/design/ui-ux-design-audit" },
    ],
  },
  {
    title: "Development",
    links: [
      { title: "AI Integration", href: "/services/ai/ai-integration" },
      { title: "Mobile App Development", href: "/services/development/mobile-app-development" },
      { title: "MVP Development", href: "/services/development/mvp-development" },
      { title: "Software Development", href: "/services/development/software-product-development" },
      { title: "CMS Development", href: "/services/development/cms-development" },
      { title: "Cloud Development", href: "/services/development/cloud-app-development" },
      { title: "API Development", href: "/services/development/api-development" },
    ],
  },
] as const;

export const PRODUCT_DISCOVERY = { title: "Product Discovery", href: "/services/product-discovery" } as const;
export const HEALTHCARE = { title: "Healthcare", href: "/healthcare" } as const;
const DESIGN_OVERVIEW = { title: "Design", href: "/services/design" } as const;
const DEVELOPMENT_OVERVIEW = { title: "Development", href: "/services/development/product-development" } as const;
const WEBFLOW_DEVELOPMENT = { title: "Webflow development", href: "/technologies/webflow-development" } as const;

type GroupLink = (typeof SERVICE_GROUPS)[number]["links"][number];
const menuServices = [
  ...CORE_DEPARTMENTS,
  ...SERVICE_GROUPS.flatMap<GroupLink>(({ links }) => links),
  DESIGN_OVERVIEW,
  DEVELOPMENT_OVERVIEW,
  WEBFLOW_DEVELOPMENT,
  PRODUCT_DISCOVERY,
  HEALTHCARE,
] as const;
const menuPaths = new Set<string>(menuServices.map(({ href }) => href));
export const SERVICE_LINKS = [...menuServices, ...FOOTER_DIRECTORY_LINKS.filter(({ href }) => !menuPaths.has(href))];
export type ServiceLink = (typeof SERVICE_LINKS)[number];

export const FOOTER_CORE_SERVICES = [
  { title: "UI/UX Design", href: "/services/design/ui-ux-design" },
  { title: "Branding", href: "/services/branding" },
  { title: "Web Design", href: "/services/design/web-design" },
  { title: "Web Development", href: "/services/development/web-development" },
  { title: "Mobile Development", href: "/services/development/mobile-app-development" },
  PRODUCT_DISCOVERY,
] satisfies { title: string; href: ServiceLink["href"] }[];

export function contactHref(service?: string) {
  return service ? `/contacts?service=${encodeURIComponent(service)}` : "/contacts";
}

export const HERO_TEAMS = [
  {
    title: "Design team",
    description: "UX/UI, Websites, Branding",
    icon: "/images/hero-link-ico1.avif",
    target: "#services",
  },
  {
    title: "Development team",
    description: "Web, Software, Mobile",
    icon: "/images/hero-link-ico2.avif",
    target: "#services",
  },
  {
    title: "Marketing team",
    description: "SEO, Content, PPC",
    icon: "/images/hero-link-ico3.avif",
    target: "#services",
  },
];

export const VALUES_METRICS = [
  { label: "Completed projects\nacross industries", value: "500+" },
  { label: "Typical time from kickoff\nto product launch", value: "2-3mo" },
  { label: "Raised by\nour clients", value: "$12B+" },
  { label: "Recent market cap of\nour biggest client", value: "$321B" },
];

type HomeService = { title: string; href: ServiceLink["href"]; preview: string };

export const HOME_SERVICE_GROUPS = [
  {
    ...DESIGN_OVERVIEW,
    illustration: "/images/development-Illustration.svg",
    services: [
      { title: "UI/UX design", href: "/services/design/ui-ux-design", preview: "/images/ui-ux-service-img.avif" },
      { title: "Web design", href: "/services/design/web-design", preview: "/images/web-design-img.avif" },
      { title: "Mobile app design", href: "/services/design/mobile-app-design", preview: "/images/Mobile-app-design.avif" },
      { title: "Landing page design", href: "/services/design/landing-page-design", preview: "/images/Landing-page-design.avif" },
      { title: "Branding", href: "/services/branding", preview: "/images/Branding.avif" },
    ] satisfies HomeService[],
  },
  {
    ...DEVELOPMENT_OVERVIEW,
    illustration: "/images/development-Illustration-2.svg",
    services: [
      { title: "Web development", href: "/services/development/web-development", preview: "/images/Web-development.avif" },
      { title: "Software development", href: "/services/development/software-product-development", preview: "/images/Software-development.avif" },
      { title: "CMS development", href: "/services/development/cms-development", preview: "/images/CMS-development.avif" },
      { ...WEBFLOW_DEVELOPMENT, preview: "/images/Webflow-development.avif" },
      { title: "Mobile development", href: "/services/development/mobile-app-development", preview: "/images/Mobile-development.avif" },
    ] satisfies HomeService[],
  },
];

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    id: "omnibuds",
    name: "OmniBuds",
    tags: ["Rebranding", "Website", "Mobile app"],
    description: "New brand identity and digital ecosystem for an ear-worn health platform",
    bgImage: "/images/case-study-omnibuds-bg.avif",
    vimeoUrl: "https://player.vimeo.com/video/1225950027?autoplay=1&loop=1&muted=1&autopause=0&title=0&byline=0&portrait=0&controls=0",
    accentColor: "#3827C7",
    timeline: "14 weeks",
    clientLocation: "San Francisco, USA",
    metrics: [
      { label: "Pre-order Conversion", value: "+184%" },
      { label: "Daily App Engagement", value: "4.8x" },
      { label: "Design System Components", value: "210+" },
    ],
    challenge:
      "OmniBuds needed to evolve from an early hardware prototype into a category-defining biometric ear-worn health platform ready for Series B investors and global consumer launch.",
    solution:
      "We crafted a cohesive visual identity, high-converting 3D product marketing site, and companion iOS/Android biometric tracking app with real-time sleep and HRV coaching.",
    deliverables: ["Brand Strategy & Identity", "3D Interactive Website", "iOS & Android UI/UX", "Design System"],
  },
  {
    id: "pluto",
    name: "Pluto",
    tags: ["Branding", "Website"],
    description: "Transforming a regional fintech into a globally positioned spend management platform.",
    bgImage: "/images/case-study-pluto-bg.avif",
    vimeoUrl: "https://player.vimeo.com/video/1222115754?autoplay=1&loop=1&muted=1&autopause=0&title=0&byline=0&portrait=0&controls=0",
    accentColor: "#255FEF",
    timeline: "10 weeks",
    clientLocation: "Dubai / London",
    metrics: [
      { label: "Enterprise Demo Requests", value: "+260%" },
      { label: "Enterprise Deals Closed", value: "3.2x" },
      { label: "Page Speed Score", value: "99/100" },
    ],
    challenge:
      "Pluto had built powerful corporate card and automated AP workflows, but their visual presence didn't reflect enterprise trust for CFOs scaling across international markets.",
    solution:
      "Halo Lab repositioned Pluto with sharp editorial typography, bespoke interactive product sandboxes, and modular Webflow architecture enabling rapid GTM launches.",
    deliverables: ["Rebranding & Visual Language", "Interactive Webflow Site", "Product Motion Graphics"],
  },
  {
    id: "stay",
    name: "Stay",
    tags: ["Branding", "Website", "Web app"],
    description: "Rebranding an insurance brokerage into a modern digital experience for expats.",
    bgImage: "/images/case-study-stay-bg.avif",
    vimeoUrl: "https://player.vimeo.com/video/1191460791?autoplay=1&loop=1&muted=1&autopause=0&title=0&byline=0&portrait=0&controls=0",
    accentColor: "#29B284",
    timeline: "16 weeks",
    clientLocation: "Lisbon, Portugal",
    metrics: [
      { label: "Quote Completion Rate", value: "74%" },
      { label: "Onboarding Time", value: "-62%" },
      { label: "Returning Policyholders", value: "91%" },
    ],
    challenge:
      "Expats navigating international health and property insurance faced confusing jargon, multi-week PDF applications, and fragmented claim portals.",
    solution:
      "We designed an approachable, warm brand identity and built a streamlined multi-step quote engine and self-service claims dashboard tailored for global citizens.",
    deliverables: ["Full Rebranding", "Quote Engine UX", "Customer Web Portal", "Front-End Engineering"],
  },
  {
    id: "relocate-now",
    name: "Relocate Now",
    tags: ["Branding", "Website", "Web app"],
    description: "From emergency team augmentation to a long-term product design partnership.",
    bgImage: "/images/case-study-relocate-now-bg.avif",
    vimeoUrl: "https://player.vimeo.com/video/1003505375?autoplay=1&loop=1&muted=1&autopause=0&title=0&byline=0&portrait=0&controls=0",
    accentColor: "#FDC448",
    timeline: "Ongoing (18+ months)",
    clientLocation: "Madrid / Berlin",
    metrics: [
      { label: "Visa Case Throughput", value: "+310%" },
      { label: "Client NPS Score", value: "94" },
      { label: "Clutch Client Rating", value: "5.0" },
    ],
    challenge:
      "Relocate Now needed immediate senior design and engineering firepower to overhaul their immigration workflow portal under tight enterprise client deadlines.",
    solution:
      "Embedded directly with their internal engineering team, Halo Lab rebuilt the document checklist workspace, automated status timelines, and public marketing presence.",
    deliverables: ["Dedicated Product Team", "SaaS Workflow Redesign", "Design Tokens", "Marketing Website"],
  },
];

export const REASONS: ReasonItem[] = [
  {
    id: "team",
    title: "Team with industry depth",
    description: "120+ experts and 500+ projects provide insights into solutions that fit the market.",
    icon: "/images/service-team-new.avif",
  },
  {
    id: "strategy",
    title: "Strategy before design",
    description: "Projects start with research, positioning, and clear goals for data-driven decisions.",
    icon: "/images/service-strategy-new.avif",
  },
  {
    id: "custom",
    title: "Custom-only approach",
    description: "No templates or generic patterns — only custom design shaped for your objectives.",
    icon: "/images/service-custom-new.avif",
  },
  {
    id: "complex",
    title: "Expertise for complex needs",
    description: "We turn complex ideas into clear, scalable designs for SaaS, B2B, and tech companies.",
    icon: "/images/service-healthcare-new.avif",
  },
  {
    id: "process",
    title: "Clear, collaborative process",
    description: "Structured communication and transparent workflows keep you aligned at every step.",
    icon: "/images/service-process-new.avif",
  },
  {
    id: "budget",
    title: "Flexible value for any budget",
    description: "Clear pricing and adaptable scopes help you stay on budget and ensure top quality.",
    icon: "/images/service-budget-new.avif",
  },
];

export const LOVE_LETTERS: ReviewItem[] = [
  {
    id: "alvaro",
    rating: "5.0",
    quote: "“Halo Lab is very organized in planning to achieve the goals within the set deadlines. We feel they were part of our internal team project.”",
    author: "Alvaro Araujo",
    role: "Founder & CEO, Relocate Now",
    avatar: "/images/review-ava_Alvaro-Araujo.avif",
  },
  {
    id: "saidou",
    rating: "5.0",
    quote: "“Their experts have a very diverse range of skills and always find a solution to exposed issues. The communication process was clear.”",
    author: "Saidou Soumare",
    role: "CTO, Vehicle Operation Platform",
    avatar: "/images/review-ava_Saidou-Soumare2.avif",
  },
  {
    id: "justin",
    rating: "5.0",
    quote: "“During the collaboration, Halo Lab prioritized our people, always taking into account our input and ideas and giving all team members a voice.”",
    author: "Justin Lopez",
    role: "Demand Generation Manager, WeSpire",
    avatar: "/images/review-ava_Justin-Lopez.avif",
  },
  {
    id: "mario",
    rating: "5.0",
    quote: "“The Halo Lab team unified branding across our patients’ app, showcasing professionalism, convenience, and consistency.”",
    author: "Mario Zusag",
    role: "CTO, nyra health",
    avatar: "/images/review-ava_Mario-Zusag.avif",
  },
  {
    id: "steve",
    rating: "5.0",
    quote: "“Halo recreated our existing portal with a modern and beautiful experience, greatly increasing usability and delight for the end user.”",
    author: "Steve Chapman",
    role: "VP Marketing, NCF",
    avatar: "/images/review-ava_Steve-Chapman.avif",
  },
  {
    id: "sarthak",
    rating: "5.0",
    quote: "“Halo Lab is brilliant. We were impressed with their timely delivery, cost-effectiveness, and the people who knew what they were doing!”",
    author: "Sarthak Sharma",
    role: "Digital Marketing, Glenveagh Properties",
    avatar: "/images/review-ava_Sarthak-Sharma.avif",
  },
  {
    id: "marshall",
    rating: "5.0",
    quote: "“The value we get from Halo Lab and their quality designs sets them apart from others. They are the right mix of price, talent, and style.”",
    author: "Marshall Haas",
    role: "CEO & Co-Founder, Need/Want",
    avatar: "/images/review-ava_Marshall-Haas.avif",
  },
  {
    id: "david",
    rating: "5.0",
    quote: "“We gave the Halo Lab team a chance, and we immediately knew they were the ones we wanted to work with.”",
    author: "David Matthews",
    role: "CEO, Dotcal",
    avatar: "/images/review-ava_David-Matthews.avif",
  },
  {
    id: "rohit",
    rating: "5.0",
    quote: "“The Halo Lab work pleasantly surprised us, and bringing in their professional design team has been a worthy investment for us.”",
    author: "Rohit Das",
    role: "CEO, Vondy",
    avatar: "/images/review-ava_Rohit-Das.avif",
  },
  {
    id: "hanna",
    rating: "5.0",
    quote: "“When collaborating with Halo Lab, we felt that communication was straightforward and that the deliverables fit what we expected.”",
    author: "Hanna Retana",
    role: "Marketing specialist, Umso",
    avatar: "/images/review-ava_placeholder-1.avif",
  },
  {
    id: "ahmed",
    rating: "5.0",
    quote: "“Halo Lab has helped us with a rebrand and defined a new name, logo, and color palette. We’ve had a great experience working with them.”",
    author: "Ahmed S.",
    role: "CTO, Spotbills",
    avatar: "/images/review-ava_placeholder-2.avif",
  },
];

export const AWARDS = [
  {
    name: "Clutch",
    image: "/images/award-clutch_grey.svg",
    href: "https://clutch.co/profile/halo-lab",
  },
  {
    name: "Trustpilot",
    image: "/images/award-trustpilot_grey.svg",
    href: "https://www.trustpilot.com/review/halo-lab.com",
  },
  {
    name: "Sortlist",
    image: "/images/award-sortlist_grey.svg",
    href: "https://www.sortlist.com/agency/halo-lab",
  },
  {
    name: "GoodFirms",
    image: "/images/award-goodfirms_grey.svg",
    href: "https://www.goodfirms.co/company/halo-lab",
  },
];

const healthcareAuthor = {
  name: "Sergiy Sumnikov",
  role: "HealthTech GM & Product Strategist",
  photo: "/images/blog/author-sergiy-sumnikov-portrait.avif",
};

export const RELATED_ARTICLES: ArticleItem[] = [
  {
    href: "/blog/healthcare-app-security-compliance",
    preview: "/images/blog/healthcare-app-security-compliance-preview.avif",
    category: "Industries",
    date: "9 Dec",
    datetime: "2026-12-09",
    title: "Healthcare app security & compliance: HIPAA, GDPR & ISO standards for mobile apps",
    readTime: "19 min read",
    summary:
      "To decide whether HIPAA, GDPR, or other rules apply to your health app, define what data you handle, where the users are, and who you work with. Once you do, identify the applicable requirements and safeguards the app must have to handle health data.",
    author: healthcareAuthor,
  },
  {
    href: "/blog/prisma-performance-bottlenecks",
    preview: "/images/blog/prisma-performance-bottlenecks-preview.avif",
    category: "Development",
    date: "8 Dec",
    datetime: "2026-12-08",
    updated: "2026-12-10",
    title: "Prisma under high concurrency: 5 NestJS bottlenecks a benchmark exposed",
    readTime: "14 min read",
    summary:
      "You probably love ordering products from online stores. Do you know what such stores are not afraid of, but should think about? The fact that during a major sale, the code may fail. But this is not a catastrophe, we tested it and found out exactly where things break.",
    author: { name: "Bohdan Koval", role: "FullStack Developer", photo: "/images/blog/bohdan-koval.webp" },
  },
  {
    href: "/blog/api-rate-limiting",
    preview: "/images/blog/api-rate-limiting-preview.avif",
    category: "Development",
    date: "27 Nov",
    datetime: "2026-11-27",
    title: "How to handle rate limiting in modern APIs",
    readTime: "16 min read",
    summary:
      "A SaaS app lets users generate ad ideas through an external AI API. The page looks frozen after the first click, so one user clicks “Generate” five more times. That’s six paid AI calls and six heavy jobs. If the whole team does it, the provider’s daily quota is gone by lunch.",
    author: { name: "Davyd Z.", role: "Full-Stack developer", photo: "/images/blog/davyd-z.webp" },
  },
  {
    href: "/blog/physician-first-design",
    preview: "/images/blog/physician-first-design-preview.avif",
    category: "Industries",
    date: "26 Nov",
    datetime: "2026-11-26",
    updated: "2026-11-27",
    title: "Physician-first design: a UX framework for clinical tools",
    readTime: "11 min read",
    summary:
      "Physician workflows rarely follow the linear sequence clinical software assumes, leading to unnecessary steps and interruptions. Physician-first design starts from the real workday instead. How do you build clinical tools around it and know they help?",
    author: healthcareAuthor,
  },
];

export const ORBITAL_SHOTS = Array.from({ length: 13 }, (_, i) => `/images/shot${i + 1}.webp`);

export const FOOTER_BADGES = [
  { name: "Clutch", label: "100+ REVIEWS", image: "/images/footer-label_clutch.svg", href: "https://clutch.co/profile/halo-lab#summary" },
  { name: "GoodFirms", label: "Top web developer", image: "/images/footer-label_goodfirms.svg", href: "https://www.goodfirms.co/company/halo-lab" },
  { name: "DesignRush", label: "Winners 2023-2024", image: "/images/footer-label_designrush.svg", href: "https://www.designrush.com/agency/profile/halo-lab" },
  { name: "Dribbble", label: "Top worldwide", image: "/images/footer-label_dribbble.svg", href: "https://dribbble.com/halolab" },
  { name: "Webflow", label: "Pro Partner", image: "/images/footer-label_webflow.svg", href: "https://webflow.com/@halolabteam" },
  { name: "Prismic", label: "Pro Partner", image: "/images/footer-label_prismic.svg", href: "https://prismic.io/hire-a-developer/halo-lab" },
  { name: "Sanity", label: "Pro Partner", image: "/images/footer-label_sanity.svg", href: "https://www.sanity.io/agency-partners/halo-lab" },
];

export const STUDIO_HIGHLIGHTS = [
  { value: "2013", label: "Founded" },
  { value: "120+", label: "Design & engineering experts" },
  { value: "500+", label: "Shipped global products" },
  { value: "$12B+", label: "Raised by client teams" },
];

export const OPEN_SOURCE_PROJECTS: OpenSourceItem[] = [
  {
    name: "eslint-config-halo-lab",
    category: "Engineering",
    description:
      "Production TypeScript, React, and Next.js linting standards shared across all Halo Lab product engineering teams.",
    installCmd: "npm install -D @halo-lab/eslint-config",
    stars: "1.4k",
  },
  {
    name: "@halo-lab/react-scroll-triggers",
    category: "Motion",
    description:
      "Lightweight GSAP ScrollTrigger & Lenis synchronization primitives for silky 60fps editorial reveals and pinned showcases.",
    installCmd: "npm install @halo-lab/react-scroll-triggers",
    stars: "890",
  },
  {
    name: "halo-design-tokens",
    category: "Design Systems",
    description:
      "Multi-brand semantic color, fluid rem scale, and accessible contrast tokens exporting cleanly from Figma to Tailwind CSS.",
    installCmd: "npm install @halo-lab/design-tokens",
    stars: "640",
  },
  {
    name: "webflow-a11y-helpers",
    category: "Webflow",
    description:
      "Zero-dependency keyboard trap, ARIA menu state, and reduced-motion utilities powering accessible marketing sites.",
    installCmd: "npm install @halo-lab/webflow-a11y",
    stars: "520",
  },
];

