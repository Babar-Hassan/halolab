import { type FormEvent, useState } from "react";
import { Mail, Plus, Minus, Check } from "lucide-react";
import { FOOTER_BADGES, FOOTER_CORE_SERVICES, HEALTHCARE } from "../data/haloContent";
import { FOOTER_ACCORDIONS, FOOTER_LEGAL_LINKS, FOOTER_NAV_LINKS } from "../data/footerLinks";
import { EMAIL_PATTERN } from "../data/contactContent";
import { useFormSubmission } from "../useFormSubmission";

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const newsletter = useFormSubmission("/api/newsletter");
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>(
    () => window.history.state?.footerAccordions ?? {}
  );

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setEmailError("Please, enter a valid email");
      return;
    }
    setEmailError("");
    if (await newsletter.submit({ email: trimmed })) setEmail("");
  };

  const toggleAccordion = (id: string) => {
    const next = { ...openAccordions, [id]: !openAccordions[id] };
    setOpenAccordions(next);
    window.history.replaceState({ ...window.history.state, footerAccordions: next }, "");
  };

  return (
    <footer className="bg-[#02021e] text-white border-t border-white/15 pt-16 pb-12 lg:pt-24 selection:bg-[#fdc448] selection:text-[#02021e]">
      <div className="halo-container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">
          {/* Offices & Contact */}
          <div className="lg:col-span-3 space-y-7 text-sm">
            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-1.5">
                Halo Lab EU
              </div>
              <div className="text-white/90 leading-relaxed">
                Warsaw, Poland
                <br />
                Cambridge Innovation Center, Chmielna 73, 00-801
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-1.5">
                Halo Lab US
              </div>
              <div className="text-white/90 leading-relaxed">
                Boston, USA
                <br />
                CIC Boston, 50 Milk St 16th floor, MA 02109
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-1.5">
                Drop us a line
              </div>
              <a
                href="mailto:inquiry@halo-lab.com"
                data-roll="inquiry@halo-lab.com"
                className="halo-roll-link text-base font-medium text-white"
              >
                <span>inquiry@halo-lab.com</span>
              </a>
            </div>
          </div>

          {/* Core Services & Core Industries */}
          <div className="lg:col-span-3 space-y-8">
            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-3">
                Core services
              </div>
              <div className="flex flex-col items-start gap-2 text-base font-medium">
                {FOOTER_CORE_SERVICES.map(({ title, href }) => (
                  <a
                    key={href}
                    href={href}
                    data-roll={title}
                    className="halo-roll-link text-white cursor-pointer"
                  >
                    <span>{title}</span>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-3">
                Core industries
              </div>
              <div className="flex flex-col items-start gap-2 text-base font-medium">
                <a
                  href={HEALTHCARE.href}
                  data-roll={HEALTHCARE.title}
                  className="halo-roll-link text-white cursor-pointer"
                >
                  <span>{HEALTHCARE.title}</span>
                </a>
                <div className="text-white/90">
                  Fintech{" "}
                  <em className="font-serif-italic text-sm text-white/60 ml-1">
                    coming soon
                  </em>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Nav */}
          <nav
            aria-label="Footer navigation"
            className="lg:col-span-2 flex flex-col items-start gap-2.5 text-lg font-medium"
          >
            {FOOTER_NAV_LINKS.map(({ title, href }) => (
              <a
                key={href}
                href={href}
                data-roll={title}
                className="halo-roll-link text-white cursor-pointer"
              >
                <span>{title}</span>
              </a>
            ))}
          </nav>

          {/* Newsletter + Socials */}
          <div className="lg:col-span-4 space-y-10">
            <form onSubmit={handleSubscribe} aria-busy={newsletter.sending} noValidate>
              <label
                htmlFor="footer-newsletter-email"
                className="block text-lg uppercase tracking-[0.04em] font-normal mb-5"
              >
                Stay in the loop:
              </label>

              <div className="relative">
                <input
                  id="footer-newsletter-email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={256}
                  disabled={newsletter.sending}
                  aria-invalid={Boolean(emailError) || undefined}
                  aria-describedby={emailError || newsletter.error ? "footer-newsletter-error" : undefined}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                    if (newsletter.submitted || newsletter.error) newsletter.reset();
                  }}
                  placeholder="Your email address"
                  className={`w-full h-14 pl-6 pr-16 rounded-full bg-transparent border text-white placeholder:text-white/55 text-base transition-colors ${
                    emailError
                      ? "border-[#ff3d2e]"
                      : "border-white/75 focus:border-[#fdc448]"
                  }`}
                />
                <button
                  type="submit"
                  disabled={newsletter.sending}
                  aria-label={newsletter.sending ? "Subscribing…" : "Subscribe to newsletter"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-[#02021e] flex items-center justify-center hover:bg-[#fdc448] transition-colors cursor-pointer"
                >
                  {newsletter.submitted ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Mail className="w-4 h-4" />
                  )}
                </button>
              </div>

              {(emailError || newsletter.error) && (
                <p id="footer-newsletter-error" role="alert" className="text-xs text-[#ff6b5e] mt-2 pl-4">{emailError || newsletter.error}</p>
              )}
              {newsletter.submitted && !emailError && (
                <p role="status" className="text-xs text-[#29b284] mt-2 pl-4">
                  Thank you for subscribing!
                </p>
              )}
            </form>

            <div>
              <div className="text-xs uppercase tracking-[0.08em] text-white/60 mb-4">
                Follow us here:
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {[
                  { name: "LinkedIn", href: "https://www.linkedin.com/company/halolabteam", short: "in" },
                  { name: "Instagram", href: "https://www.instagram.com/halolabteam/", short: "IG" },
                  { name: "Dribbble", href: "https://dribbble.com/halolab", short: "Dr" },
                  { name: "Behance", href: "https://www.behance.net/halolab", short: "Bē" },
                  { name: "Webflow", href: "https://webflow.com/@halolabteam", short: "Wf" },
                  { name: "GitHub", href: "https://github.com/Halo-Lab", short: "GH" },
                ].map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.name}
                    className="w-11 h-11 rounded-full border border-white/25 flex items-center justify-center text-xs font-semibold text-white hover:bg-white hover:text-[#02021e] transition-colors"
                  >
                    {soc.short}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 7 Partner & Award Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-20">
          {FOOTER_BADGES.map((badge) => (
            <a
              key={badge.name}
              href={badge.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative h-16 rounded-lg bg-[#14142d] overflow-hidden flex items-center justify-center border border-white/5 hover:border-white/20 transition-colors"
            >
              <img
                src={badge.image}
                alt={badge.name}
                className="w-full h-full object-contain transition-opacity duration-200 group-hover:opacity-20"
              />
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-medium uppercase tracking-wider text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2 text-center">
                {badge.label}
              </span>
            </a>
          ))}
        </div>

        {/* Expandable SEO Directory Accordions */}
        <div className="mt-12 border-b border-white/25">
          {FOOTER_ACCORDIONS.map((acc) => {
            const isOpen = !!openAccordions[acc.id];
            return (
              <div key={acc.id} className="border-t border-white/25">
                <button
                  type="button"
                  onClick={() => toggleAccordion(acc.id)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[4.5rem] py-4 flex items-center justify-between text-left text-lg sm:text-xl font-medium text-white hover:text-[#fdc448] transition-colors cursor-pointer"
                >
                  <span>{acc.title}</span>
                  <span className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center shrink-0">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-8 pt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {acc.groups.map((grp) => (
                      <div key={grp.heading}>
                        <div className="text-xs uppercase tracking-[0.08em] text-white/55 mb-3">
                          {grp.heading}
                        </div>
                        <ul className="space-y-2 text-sm text-white/80">
                          {grp.items.map(({ title, href }) => (
                            <li key={href}>
                              <a
                                href={href}
                                className="hover:text-[#fdc448] transition-colors text-left cursor-pointer"
                              >
                                {title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
          <div>© 2026 Halo Lab. All rights reserved.</div>
          <div className="flex items-center gap-6">
            {FOOTER_LEGAL_LINKS.map(({ title, href }) => (
              <a key={href} href={href} className="hover:text-white transition-colors">
                {title}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
