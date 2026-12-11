import policy from "../data/policy.html?raw";
import { FOOTER_LEGAL_LINKS } from "../data/footerLinks";
import { usePagePosition } from "../usePagePosition";
import DestinationLayout from "./DestinationLayout";
import "./articles.css";
import "./footerPages.css";

export default function PolicyPage() {
  usePagePosition();

  return (
    <DestinationLayout title="Cookie Policy" lightHeader>
      <div className="bg-white text-[#02021e]">
        <div className="halo-container policy-layout">
          <aside>
            <nav className="article-contents sticky top-24" aria-label="Policy sections">
              <h2>Contents</h2>
              <ol>
                <li><a href="#halo-lab-cookie-policy">Cookie Policy</a></li>
                {FOOTER_LEGAL_LINKS.map(({ title, href }) => (
                  <li key={href}><a href={href.slice(href.indexOf("#"))}>{title}</a></li>
                ))}
              </ol>
            </nav>
          </aside>
          <article className="article-copy policy-copy" dangerouslySetInnerHTML={{ __html: policy }} />
        </div>
      </div>
    </DestinationLayout>
  );
}
