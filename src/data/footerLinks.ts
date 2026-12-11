export const FOOTER_INFO_PATHS = {
  referral: "/referral-program",
  faq: "/faq",
  reviews: "/reviews",
  policy: "/cookie-policy",
} as const;

export const FOOTER_NAV_LINKS = [
  { title: "Projects", href: "/projects" },
  { title: "Open Source", href: "/opensource" },
  { title: "Referral Program", href: FOOTER_INFO_PATHS.referral },
  { title: "Calculator", href: "/pricing" },
  { title: "About us", href: "/about-us" },
  { title: "Blog", href: "/blog" },
  { title: "Contacts", href: "/contacts" },
  { title: "FAQ", href: FOOTER_INFO_PATHS.faq },
  { title: "Reviews", href: FOOTER_INFO_PATHS.reviews },
];

export const FOOTER_LEGAL_LINKS = [
  { title: "Terms and Conditions", href: `${FOOTER_INFO_PATHS.policy}#halo-lab-website-terms-of-use` },
  { title: "Privacy Policy", href: `${FOOTER_INFO_PATHS.policy}#halo-lab-privacy-policy` },
];

export const FOOTER_ACCORDIONS = [
  {
    id: "services",
    title: "Show all services",
    groups: [
      {
        heading: "Design",
        items: [
          { title: "Product Design", href: "/services/design/product-design" },
          { title: "Web Design", href: "/services/design/web-design" },
          { title: "UI/UX Design", href: "/services/design/ui-ux-design" },
          { title: "Responsive Web Design", href: "/services/design/responsive-web-design" },
          { title: "Mobile App Design", href: "/services/design/mobile-app-design" },
          { title: "Landing Website Design", href: "/services/design/landing-page-design" },
          { title: "SaaS Website Design", href: "/saas/web-design" },
          { title: "Branding Services", href: "/services/branding" },
          { title: "Website redesign", href: "/services/design/web-redesign" },
          { title: "Rebranding", href: "/services/branding/rebranding" },
          { title: "Social Media Design", href: "/services/branding/social-media-design" },
          { title: "Pitch Deck Design", href: "/services/design/pitch-deck-design" },
        ],
      },
      {
        heading: "Development",
        items: [
          { title: "Product Development", href: "/services/development/product-development" },
          { title: "Software Product Development", href: "/services/development/software-product-development" },
          { title: "Web Development", href: "/services/development/web-development" },
          { title: "CMS Development", href: "/services/development/cms-development" },
          { title: "MVP development", href: "/services/development/mvp-development" },
          { title: "Mobile app development", href: "/services/development/mobile-app-development" },
          { title: "Back-end development", href: "/services/development/back-end-development" },
          { title: "Front-end Development", href: "/services/development/front-end-development" },
          { title: "Web portal development", href: "/services/development/web-portal-development" },
        ],
      },
    ],
  },
  {
    id: "technologies",
    title: "Show all technologies",
    groups: [
      {
        heading: "Back-end / Front-end",
        items: [
          { title: "Node JS", href: "/technologies/node-js-development" },
          { title: "React JS", href: "/technologies/react-js-development" },
          { title: "Next JS", href: "/technologies/next-js-development" },
          { title: "Vue JS", href: "/technologies/vue-js-development" },
          { title: "Gatsby", href: "/technologies/gatsby-development" },
        ],
      },
      {
        heading: "CMS",
        items: [
          { title: "Prismic", href: "/technologies/prismic-development" },
          { title: "Sanity", href: "/technologies/sanity-cms-development" },
          { title: "Webflow", href: "/technologies/webflow-development" },
        ],
      },
      { heading: "Cloud", items: [{ title: "AWS", href: "/technologies/aws-development" }] },
    ],
  },
  {
    id: "industries",
    title: "Show all industries",
    groups: [
      {
        heading: "Healthcare",
        items: [
          { title: "Healthcare software development", href: "/healthcare/software-development" },
          { title: "Healthcare app development", href: "/healthcare/app-development" },
          { title: "Healthcare UI/UX design", href: "/healthcare/ui-ux-design" },
          { title: "Medical apps for patients", href: "/healthcare/patient-app-development" },
          { title: "Healthcare software testing", href: "/healthcare/software-testing" },
          { title: "Telemedicine app development", href: "/healthcare/telemedicine-app-development" },
          { title: "Healthcare website design", href: "/healthcare/web-design" },
        ],
      },
      {
        heading: "Education",
        items: [
          { title: "Education app development", href: "/education/app-development" },
          { title: "LMS development services", href: "/education/lms-development" },
          { title: "E-learning application development", href: "/education/elearning-app-development" },
          { title: "Education portals development", href: "/education/portal-development" },
          { title: "School management software", href: "/education/school-management-software-development" },
        ],
      },
      {
        heading: "Finance",
        items: [
          { title: "Web design for financial services", href: "/fintech/web-design" },
          { title: "Banking apps development", href: "/fintech/mobile-banking-app-development" },
          { title: "Payment app development", href: "/fintech/payment-app-development" },
          { title: "Payment integration services", href: "/fintech/payment-integration" },
        ],
      },
      {
        heading: "Transportation and Logistics",
        items: [
          { title: "Transportation software development", href: "/logistics/software-development" },
          { title: "Logistics app development", href: "/logistics/app-development" },
          { title: "Logistics web design", href: "/logistics/web-design" },
          { title: "Transportation management software", href: "/logistics/transportation-management-software" },
          { title: "Supply chain software development", href: "/logistics/supply-chain-software-development" },
        ],
      },
      {
        heading: "Machine Learning & AI",
        items: [
          { title: "AI integration services", href: "/services/ai/ai-integration" },
          { title: "AI chatbot development", href: "/services/ai/chatbot-development" },
          { title: "ChatGPT integration", href: "/services/ai/chatgpt-integration" },
        ],
      },
    ],
  },
] as const;

type DirectoryLink = (typeof FOOTER_ACCORDIONS)[number]["groups"][number]["items"][number];
export const FOOTER_DIRECTORY_LINKS = FOOTER_ACCORDIONS.flatMap<DirectoryLink>(({ groups }) =>
  groups.flatMap<DirectoryLink>(({ items }) => items)
);
