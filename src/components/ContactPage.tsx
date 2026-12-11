import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_FAQ, CONTACT_REVIEWS } from "../data/contactContent";
import ContactForm from "./ContactForm";
import "./contact.css";

function ContactReviews() {
  return (
    <section className="contact-reviews" aria-label="Client reviews">
      <div className="contact-review-track">
        {[false, true].map((copy) => (
          <div className="contact-review-set" key={String(copy)} aria-hidden={copy || undefined}>
            {CONTACT_REVIEWS.map((review) => (
              <figure key={review.company} className="contact-review">
                <img
                  className="contact-review-logo"
                  src={`/images/logo-contact-${review.logo}.svg`}
                  alt={review.company}
                />
                <span className="contact-review-industry">{review.industry}</span>
                <blockquote>“{review.quote}”</blockquote>
                <figcaption>
                  <img src={`/images/review-ava_${review.avatar}.avif`} alt="" />
                  <span>
                    {review.name}
                    <small>{review.role}</small>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ContactPage() {
  const [faqOpen, setFaqOpen] = useState(false);
  const faqTrigger = useRef<HTMLButtonElement>(null);
  const faqClose = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    document.title = "Contacts — Halo Lab";
  }, []);

  function closeFaq() {
    setFaqOpen(false);
    faqTrigger.current?.focus();
  }

  useEffect(() => {
    if (!faqOpen) return;
    faqClose.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFaq();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [faqOpen]);

  return (
    <main className="contact-page">
      <div className="contact-shell">
        <header className="contact-masthead">
          <a href="/" aria-label="Halo Lab home">
            <picture>
              <source
                media="(min-width: 768px) and (max-width: 991px)"
                srcSet="/images/logo-halolab-symbol.svg"
              />
              <img src="/images/logo.svg" alt="Halo Lab" />
            </picture>
          </a>
          <div className="contact-direct">
            <span>Prefer direct mail?</span>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
        </header>
        <div className="contact-main">
          <ContactForm />
          <aside
            hidden={!faqOpen}
            id="contact-faq"
            className="contact-faq"
            aria-label="Frequently asked questions"
          >
            <button type="button" ref={faqClose} onClick={closeFaq} aria-label="Close FAQ">
              <X />
            </button>
            <dl>
              {CONTACT_FAQ.map(({ question, answer }) => (
                <div key={question}>
                  <dt>{question}</dt>
                  <dd>{answer}</dd>
                </div>
              ))}
            </dl>
          </aside>
          <ContactReviews />
        </div>
        <div className="contact-benefits">
          <ul>
            <li>We will respond to you within 24 hours</li>
            <li>We’ll sign an NDA if requested</li>
            <li>Access to dedicated product specialists</li>
          </ul>
          <div>
            <span>Have questions?</span>{" "}
            <button
              type="button"
              ref={faqTrigger}
              aria-expanded={faqOpen}
              aria-controls="contact-faq"
              onClick={() => setFaqOpen(!faqOpen)}
            >
              Check our FAQ
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
