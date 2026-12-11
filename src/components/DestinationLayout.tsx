import { useEffect, type ReactNode } from "react";
import Header from "./Header";
import "./destinations.css";

interface DestinationLayoutProps {
  title: string;
  lightHeader?: boolean;
  children: ReactNode;
}

export default function DestinationLayout({ title, lightHeader, children }: DestinationLayoutProps) {
  useEffect(() => {
    document.title = `${title} — Halo Lab`;
  }, [title]);

  return (
    <div className="destination">
      <Header light={lightHeader} />
      <main>{children}</main>
    </div>
  );
}
