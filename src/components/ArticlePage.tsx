import { useEffect, useMemo } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { type ArticleItem, contactHref, RELATED_ARTICLES } from "../data/haloContent";
import { usePagePosition } from "../usePagePosition";
import DestinationLayout from "./DestinationLayout";
import "./articles.css";

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export default function ArticlePage({ article, body }: { article: ArticleItem; body: string }) {
  usePagePosition();
  const headings = useMemo(() => {
    const template = document.createElement("template");
    template.innerHTML = body;
    return Array.from(template.content.querySelectorAll("h2[id]"), ({ id, textContent }) => ({ id, title: textContent }));
  }, [body]);

  useEffect(() => {
    document.querySelector('meta[name="description"]')?.setAttribute("content", article.summary);
  }, [article]);

  return (
    <DestinationLayout title={article.title}>
      <article className="article-page">
        <header className="article-hero">
          <div className="halo-container">
            <nav aria-label="Breadcrumb" className="destination-breadcrumb">
              <a href="/blog">Blog</a>
              <span aria-hidden="true">/</span>
              <a href={`/blog?category=${encodeURIComponent(article.category)}`}>{article.category}</a>
            </nav>
            <h1>{article.title}</h1>
            <div className="article-params">
              <div className="article-dates">
                <CalendarDays aria-hidden="true" />
                <time dateTime={article.datetime}>{longDate.format(new Date(article.datetime))}</time>
                {article.updated && (
                  <span>Updated <time dateTime={article.updated}>{longDate.format(new Date(article.updated))}</time></span>
                )}
              </div>
              <span className="whitespace-nowrap">{article.readTime}</span>
            </div>
          </div>
        </header>

        <div className="halo-container article-reading">
          <p className="article-intro">{article.summary}</p>
          <aside className="article-sidebar">
            <div className="article-author">
              <img src={article.author.photo} alt="" width="56" height="56" />
              <div>
                <p>{article.author.name}</p>
                <span>{article.author.role}</span>
              </div>
            </div>
            <div className="article-sidebar-links">
              <nav className="article-contents" aria-labelledby="article-contents-title">
                <h2 id="article-contents-title">Table of contents</h2>
                <ol>
                  {headings.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}
                </ol>
              </nav>
              <a className="article-question" href={contactHref(article.category)}>
                <span>Have a question?<small>Ask our experts</small></span>
                <ArrowRight aria-hidden="true" />
              </a>
            </div>
          </aside>
          {/* The editorial HTML is bundled from local files in src/data/articles. */}
          <div className="article-copy" dangerouslySetInnerHTML={{ __html: body }} />
        </div>
      </article>

      <section className="article-more" aria-labelledby="article-more-title">
        <div className="halo-container">
          <div className="article-more-heading">
            <h2 id="article-more-title">You may also like</h2>
            <a href="/blog">All articles <ArrowRight aria-hidden="true" /></a>
          </div>
          <ul>
            {RELATED_ARTICLES.filter((item) => item.href !== article.href).map((item) => (
              <li key={item.href}>
                <a href={item.href}>
                  <img src={item.preview} alt="" loading="lazy" width="800" height="450" />
                  <p>{item.category} <span aria-hidden="true">/</span> <time dateTime={item.datetime}>{item.date}</time></p>
                  <h3>{item.title}</h3>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </DestinationLayout>
  );
}
