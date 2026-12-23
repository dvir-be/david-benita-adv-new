import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Mail,
  Phone,
  Sparkles,
} from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { articlePublication, getContentModified } from "../config/contentRevisions";
import { getGuideSources } from "../data/guideSources";
import { buildWhatsAppUrl } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { VIEW_TRANSITION } from "../lib/motion";
import { trackLeadEvent } from "../lib/analytics";
import { WhatsAppIcon } from "./Icons";

export function ArticleGuideView({
  articleId,
  isSsr = false,
  onSelectGuide,
  onSelectArticle,
  onBackHome,
  onConsultWithSummary,
}) {
  const { lang, firm, articles, guides, ui } = useLocale();
  const articleList = Object.values(articles);
  const article = articles[articleId] || articleList[0];
  const parentGuide = guides[article.parentGuideId];
  const dateModified = getContentModified(buildRoutePath(lang, null, article.id));
  const sources = getGuideSources(lang, article.id);
  const otherArticles = articleList.filter(
    (item) => item.id !== article.id && (item.parentGuideId === article.parentGuideId || article.relatedIds?.includes(item.id))
  );
  const authorLine = articlePublication[article.id].author === "attorney"
    ? ui.articleAuthorLine
    : firm.fullName;
  const headingRef = useRef(null);

  useEffect(() => {
    const fragment = document.getElementById(window.location.hash.slice(1));
    if (fragment) {
      fragment.scrollIntoView();
      return;
    }
    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [article.id, lang]);

  const waUrl = buildWhatsAppUrl(
    [
      ui.waGreeting,
      `${ui.guideNoteEmptyPrefix} ${article.consultationTopic || article.caseType}.`,
      ui.guideNoteEmptySuffix,
    ].join("\n"),
    firm.whatsappDefaultText
  );

  const handleLinkNav = (e, cb) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    cb();
  };

  return (
    <motion.article
      key={`${lang}-article-${article.id}`}
      className="guide-page"
      initial={isSsr ? false : { opacity: 0.94, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={VIEW_TRANSITION}
    >
      {/* Top Breadcrumb Bar */}
      <div className="guide-topbar">
        <div className="container guide-topbar-inner">
          <a
            href={buildRoutePath(lang, null, null)}
            className="guide-back-btn"
            onClick={(e) => handleLinkNav(e, onBackHome)}
          >
            <ArrowRight size={17} aria-hidden="true" />
            <span>{ui.guideBackHome}</span>
          </a>

          <a href={buildRoutePath(lang, "guides")} className="guide-back-btn">
            <BookOpen size={17} aria-hidden="true" />
            {ui.guidesStripHeading}
          </a>
          {parentGuide && (
            <a
              href={buildRoutePath(lang, parentGuide.id, null)}
              className="guide-switch-pill guide-switch-pill-primary"
              onClick={(e) =>
                handleLinkNav(e, () => onSelectGuide(parentGuide.id))
              }
            >
              {ui.articleBackToDept}: {parentGuide.title}
            </a>
          )}
        </div>
      </div>

      {/* Article Hero */}
      <section className="guide-hero">
        <div className="container guide-hero-inner">
          <div className="guide-hero-copy">
            <div className="guide-hero-badge">
              <BookOpen size={17} aria-hidden="true" />
              <span>{article.badge}</span>
            </div>

            <h1 ref={headingRef} tabIndex={-1} className="guide-title">
              {article.title}
            </h1>
            <p className="guide-subtitle">{article.subtitle}</p>

            <div className="article-meta-row">
              <span>{authorLine}</span>
              <span className="article-meta-date">
                <Calendar size={14} aria-hidden="true" />
                <span>
                  {ui.articleUpdatedLabel}{" "}
                  <time dateTime={dateModified} className="ltr-num">
                    {dateModified}
                  </time>
                </span>
              </span>
            </div>

            <div className="hero-actions">
              <a
                href={firm.phoneHref}
                className="btn btn-primary btn-lg"
                onClick={() =>
                  trackLeadEvent("phone_click", {
                    source: `article_${article.id}`,
                    lang,
                  })
                }
              >
                <Phone size={18} aria-hidden="true" />
                <span>{ui.scheduleCallLabel}</span>
                <span className="ltr-num">{firm.phoneDisplay}</span>
              </a>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                onClick={() =>
                  trackLeadEvent("whatsapp_click", {
                    source: `article_${article.id}`,
                    lang,
                  })
                }
              >
                <WhatsAppIcon size={18} />
                <span>{ui.guideSendWaBtn}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Main Article Body + GEO Quick Answer Box */}
      <section className="article-body-section">
        <div className="container article-container">
          <aside className="geo-answer-box" aria-labelledby="geo-quick-heading">
            <div className="geo-answer-head">
              <Sparkles size={17} aria-hidden="true" />
              <h2 id="geo-quick-heading" className="geo-answer-title">
                {article.quickAnswerTitle}
              </h2>
            </div>
            <p className="geo-answer-text">{article.quickAnswer}</p>
          </aside>

          <nav aria-label={ui.readByTopic} className="article-contents">
            <strong>{ui.readByTopic}</strong>
            <ol>
              {article.sections.map((part, index) => (
                <li key={part.heading}><a href={"#section-" + (index + 1)}>{part.heading}</a></li>
              ))}
              {article.tableRows?.length > 0 && (
                <li><a href="#article-table-heading">{article.tableTitle}</a></li>
              )}
              {article.faqs?.length > 0 && <li><a href="#article-faq-heading">{ui.faqHeading}</a></li>}
            </ol>
          </nav>
          <div className="article-sections">
            {article.sections.map((sec, index) => (
              <section key={sec.heading} className="article-section-block">
                <h2 id={"section-" + (index + 1)} className="article-h2">{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx} className="article-p">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {article.tableRows && article.tableRows.length > 0 && (
            <section
              className="article-table-section"
              aria-labelledby="article-table-heading"
            >
              <h2 id="article-table-heading" className="article-h2">
                {article.tableTitle}
              </h2>
              <div className="guide-table-wrap">
                <table className="guide-table">
                  <thead>
                    <tr>
                      {article.tableHeaders.map((header) => (
                        <th key={header} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {article.tableRows.map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, cIdx) => (
                          <td key={cIdx}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {article.faqs && article.faqs.length > 0 && (
            <section
              className="dept-faq-section"
              aria-labelledby="article-faq-heading"
            >
              <h2 id="article-faq-heading" className="article-h2">
                {ui.deptFaqHeading}
              </h2>
              <div className="dept-faq-list">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="dept-faq-card">
                    <h3 className="dept-faq-q">{faq.question}</h3>
                    <p className="dept-faq-a">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sources.length > 0 && (
            <section
              className="article-section-block"
              aria-labelledby="article-sources-heading"
            >
              <h2 id="article-sources-heading" className="article-h2">
                {ui.articleSourcesHeading}
              </h2>
              <ul className="article-sources">
                {sources.map((source) => (
                  <li key={source.url} className="article-p">
                    <a href={source.url}>{source.name}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Cross-links to other guides */}
          <section
            className="related-guides-box"
            aria-labelledby="more-guides-heading"
          >
            <h2 id="more-guides-heading" className="related-guides-title">
              {ui.articleMoreGuides}
            </h2>
            <div className="related-guides-grid">
              {otherArticles.map((item) => (
                <a
                  key={item.id}
                  href={buildRoutePath(lang, null, item.id)}
                  className="related-guide-card"
                  onClick={(e) =>
                    handleLinkNav(e, () => onSelectArticle(item.id))
                  }
                >
                  <span className="related-guide-badge">{item.badge}</span>
                  <span className="related-guide-name">{item.title}</span>
                  <span className="related-guide-cta">
                    <span>{ui.relatedArticleCta}</span>
                    <ArrowLeft size={15} aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </section>

      {/* Bottom Consultation Strip */}
      <section className="guide-cta-band">
        <div className="container guide-cta-inner">
          <div className="guide-cta-copy">
            <h2 className="guide-cta-title">
              {article.closingTitle || parentGuide?.closingTitle || article.caseType}
            </h2>
            <p className="guide-cta-sub">
              {article.closingSub || parentGuide?.closingSub || article.subtitle} {firm.fullName}
              {lang === "ar" ? "،" : ","} {firm.address}.
            </p>
          </div>
          <div className="guide-cta-buttons">
            <a
              href={firm.phoneHref}
              className="btn btn-primary btn-lg"
              onClick={() =>
                trackLeadEvent("phone_click", {
                  source: `article_bottom_${article.id}`,
                  lang,
                })
              }
            >
              <Phone size={18} aria-hidden="true" />
              <span className="ltr-num">{firm.phoneDisplay}</span>
            </a>
            <button
              type="button"
              className="btn btn-secondary-outline btn-lg"
              onClick={() =>
                onConsultWithSummary({
                  caseType: article.caseType,
                  notes: `${ui.guideNoteEmptyPrefix} ${article.consultationTopic || article.title}. ${ui.guideNoteEmptySuffix}`,
                })
              }
            >
              <Mail size={18} aria-hidden="true" />
              <span>{ui.guideLeaveEmail}</span>
            </button>
          </div>
        </div>
      </section>
    </motion.article>
  );
}
