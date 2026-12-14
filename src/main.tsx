import { createRoot } from "react-dom/client";
import type { ComponentType } from "react";
import SiteFooter from "./components/SiteFooter";
import { FOOTER_INFO_PATHS } from "./data/footerLinks";
import { RELATED_ARTICLES } from "./data/haloContent";
import "./index.css";

const root = createRoot(document.getElementById("root")!);

const informationPages: Record<string, () => Promise<{ default: ComponentType }>> = {
  [FOOTER_INFO_PATHS.referral]: () => import("./components/ReferralPage"),
  [FOOTER_INFO_PATHS.faq]: () => import("./components/FaqPage"),
  [FOOTER_INFO_PATHS.reviews]: () => import("./components/ReviewsPage"),
  [FOOTER_INFO_PATHS.policy]: () => import("./components/PolicyPage"),
};

async function loadPage() {
  const path = window.location.pathname.replace(/\/index\.html$/, "/").replace(/\/+$/, "") || "/";
  if (path === "/") {
    const { default: Home } = await import("./App");
    return <Home />;
  }
  if (path === "/contacts") {
    const { default: ContactPage } = await import("./components/ContactPage");
    return <ContactPage />;
  }
  if (path === "/login" || path === "/signup") {
    const { default: AuthPage } = await import("./components/AuthPage");
    return <AuthPage mode={path === "/login" ? "login" : "register"} />;
  }
  const loadInformationPage = informationPages[path];
  if (loadInformationPage) {
    const { default: Page } = await loadInformationPage();
    return <Page />;
  }
  const article = RELATED_ARTICLES.find((item) => item.href === path);
  if (article) {
    const slug = article.href.slice("/blog/".length);
    const [{ default: ArticlePage }, { default: body }] = await Promise.all([
      import("./components/ArticlePage"),
      import(`./data/articles/${slug}.html?raw`),
    ]);
    return <ArticlePage article={article} body={body} />;
  }
  const { default: NavigationPage } = await import("./components/NavigationPage");
  return <NavigationPage path={path} />;
}

loadPage().then((page) => {
  root.render(
    <>
      {page}
      <SiteFooter />
    </>
  );
});
