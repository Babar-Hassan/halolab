import { HEALTHCARE, SERVICE_LINKS, STUDIO_LINKS } from "../data/haloContent";
import { SERVICE_CONTENT } from "../data/serviceContent";
import DestinationLayout from "./DestinationLayout";
import ProjectsPage from "./ProjectsPage";
import ServicePage from "./ServicePage";
import StudioPage from "./StudioPage";

export default function NavigationPage({ path }: { path: string }) {
  const service = SERVICE_LINKS.find((link) => link.href === path);
  const studio = STUDIO_LINKS.find((link) => link.href === path);
  const projects = path === "/projects";
  const content = service && SERVICE_CONTENT[service.href];
  const title = content?.heading ?? studio?.title;

  return (
    <DestinationLayout
      title={title ?? (projects ? "Projects" : "Page not found")}
      lightHeader={path === HEALTHCARE.href || content?.reel === "healthcare"}
    >
      {service && <ServicePage link={service} />}
      {studio && <StudioPage page={studio.key} />}
      {projects && <ProjectsPage />}
      {!service && !studio && !projects && (
        <section className="halo-container studio-content">
          <h1 className="studio-heading">Page not found</h1>
          <a className="destination-button mt-6" href="/">
            Return home
          </a>
        </section>
      )}
    </DestinationLayout>
  );
}
