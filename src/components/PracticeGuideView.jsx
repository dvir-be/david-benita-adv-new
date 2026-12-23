import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileText,
  Mail,
  Phone,
  Sparkles,
  Square,
} from "lucide-react";
import { getGuideSources } from "../data/guideSources";
import { buildRoutePath } from "../config/routes";
import { getContentModified } from "../config/contentRevisions";
import { buildWhatsAppUrl } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { VIEW_TRANSITION } from "../lib/motion";
import { trackLeadEvent } from "../lib/analytics";
import { PracticeIcon, WhatsAppIcon } from "./Icons";

export function PracticeGuideView({
  guideId,
  isSsr = false,
  onSelectGuide,
  onSelectArticle,
  onBackHome,
  onConsultWithSummary,
}) {
  const {
    lang,
    firm,
    departmentAreas,
    tortInsuranceAreas,
    practiceAreas,
    guides,
    articles,
    defaultGuideId,
    ui,
  } = useLocale();

  const guide = guides[guideId] || guides[defaultGuideId];
  const areaMeta =
    practiceAreas.find((a) => a.id === guide.id) || practiceAreas[0];
  const relatedArticles = Object.values(articles).filter(
    (article) => article.parentGuideId === guide.id
  );
  const sources = getGuideSources(lang, guide.id);
  const modified = getContentModified(buildRoutePath(lang, guide.id));
  const isDepartment = guide.kind === "department";
  const [checkedDocs, setCheckedDocs] = useState([]);
  const headingRef = useRef(null);

  useEffect(() => {
    setCheckedDocs([]);
    window.scrollTo({ top: 0, behavior: "auto" });
    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "auto" });
      headingRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [guide.id, lang]);

  const toggleDoc = (docLabel) => {
    setCheckedDocs((prev) =>
      prev.includes(docLabel)
        ? prev.filter((d) => d !== docLabel)
        : [...prev, docLabel]
    );
  };

  const buildChecklistNotes = () => {
    if (checkedDocs.length === 0) {
      return `${ui.guideNoteEmptyPrefix} ${guide.title}. ${ui.guideNoteEmptySuffix}`;
    }
    return [
      `${ui.guideNoteEmptyPrefix} ${guide.title}.`,
      ui.guideNoteDocsHeader,
      ...checkedDocs.map((d) => `- ${d}`),
      ui.guideNoteEmptySuffix,
    ].join("\n");
  };

  const guideWaUrl = buildWhatsAppUrl(
    [ui.waGreeting, buildChecklistNotes()].join("\n"),
    firm.whatsappDefaultText
  );

  const handleGuideEmail = () => {
    onConsultWithSummary({
      caseType: guide.caseType,
      notes: buildChecklistNotes(),
    });
  };

  const handleBackClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onBackHome();
  };

  const handleSwitchClick = (e, areaId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onSelectGuide(areaId);
  };

  const handleArticleClick = (e, articleId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onSelectArticle?.(articleId);
  };

  return (
    <motion.div
      key={`${lang}-${guide.id}`}
      className="guide-page"
      initial={isSsr ? false : { opacity: 0.94, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={VIEW_TRANSITION}
    >
      {/* Top Breadcrumb + Practice Area Switcher Bar */}
      <div className="guide-topbar">
        <div className="container guide-topbar-inner">
          <a
            href={buildRoutePath(lang, null, null)}
            className="guide-back-btn"
            onClick={handleBackClick}
          >
            <ArrowRight size={17} aria-hidden="true" />
            <span>{ui.guideBackHome}</span>
          </a>

          <nav className="guide-switcher" aria-label={ui.guideSwitcherAria}>
            {departmentAreas.map((area) => {
              const isCurrent = area.id === guide.id;
              return (
                <a
                  key={area.id}
                  href={buildRoutePath(lang, area.id, null)}
                  className={`guide-switch-pill guide-switch-pill-primary${
                    isCurrent ? " active" : ""
                  }`}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(e) => handleSwitchClick(e, area.id)}
                >
                  {area.pillLabel}
                </a>
              );
            })}
            <span className="guide-switch-divider" aria-hidden="true" />
            {tortInsuranceAreas.map((area) => {
              const isCurrent = area.id === guide.id;
              return (
                <a
                  key={area.id}
                  href={buildRoutePath(lang, area.id, null)}
                  className={`guide-switch-pill guide-switch-pill-secondary${
                    isCurrent ? " active" : ""
                  }`}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={(e) => handleSwitchClick(e, area.id)}
                >
                  {area.pillLabel}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Executive Dark Hero */}
      <section className="guide-hero">
        <div className="container guide-hero-inner">
          <div className="guide-hero-copy">
            <div className="guide-hero-badge">
              <PracticeIcon name={areaMeta.icon} size={18} />
              <span>
                {isDepartment ? ui.guideBadgeDept : ui.guideBadgeTort}
              </span>
            </div>

            <h1 ref={headingRef} tabIndex={-1} className="guide-title">
              {guide.searchTitle}
            </h1>
            <p className="guide-subtitle">{guide.subtitle}</p>

            <div className="guide-intro-paragraphs">
              {guide.introParagraphs.map((paragraph, idx) => (
                <p key={idx} className="guide-lead">
                  {paragraph}
                </p>
              ))}
            </div>

            {guide.timeLimitNote && (
              <div className="guide-deadline-box">
                <Clock size={18} aria-hidden="true" />
                <p>{guide.timeLimitNote}</p>
              </div>
            )}

            <div className="hero-actions">
              <a
                href={firm.phoneHref}
                className="btn btn-primary btn-lg"
                onClick={() =>
                  trackLeadEvent("phone_click", {
                    source: `guide_${guide.id}`,
                    lang,
                  })
                }
              >
                <Phone size={18} aria-hidden="true" />
                <span>{ui.scheduleCallLabel}</span>
                <span className="ltr-num">{firm.phoneDisplay}</span>
              </a>

              <a
                href={guideWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
                onClick={() =>
                  trackLeadEvent("whatsapp_click", {
                    source: `guide_${guide.id}`,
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

      {/* GEO Answer-First Summary + Optional Deep-Dive Guide Link */}
      {guide.geoAnswer && (
        <section className="geo-summary-strip" aria-label={ui.geoSummaryLabel}>
          <div className="container geo-summary-grid">
            <div className="geo-answer-box">
              <div className="geo-answer-head">
                <Sparkles size={16} aria-hidden="true" />
                <span className="geo-answer-label">{ui.geoSummaryLabel}</span>
              </div>
              <p className="geo-answer-text">{guide.geoAnswer}</p>
              {sources.length > 0 && (
                <div className="service-sources">
                  <strong>{ui.articleSourcesHeading}</strong>
                  {sources.map((source) => (
                    <a href={source.url} key={source.url}>{source.name}</a>
                  ))}
                </div>
              )}
              <p className="geo-freshness-line">
                <Calendar size={13} aria-hidden="true" />
                <span>
                  {ui.articleUpdatedLabel}{" "}
                  <time dateTime={modified} className="ltr-num">
                    {modified}
                  </time>
                </span>
              </p>
            </div>

            {relatedArticles.length > 0 && (
              <div className="department-guides">
                {relatedArticles.map((relatedArticle) => (
                  <a
                    key={relatedArticle.id}
                    href={buildRoutePath(lang, null, relatedArticle.id)}
                    className="related-article-banner"
                    onClick={(e) => handleArticleClick(e, relatedArticle.id)}
                  >
                    <span className="related-article-eyebrow">
                      <BookOpen size={15} aria-hidden="true" />
                      <span>{relatedArticle.badge}</span>
                    </span>
                    <strong className="related-article-title">
                      {relatedArticle.title}
                    </strong>
                    <span className="related-guide-cta">
                      <span>{ui.relatedArticleCta}</span>
                      <ArrowLeft size={15} aria-hidden="true" />
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Department Sub-Services Grid (For the 3 PDF Departments) */}
      {guide.services && (
        <section
          className="guide-services-section"
          aria-labelledby="dept-services-heading"
        >
          <div className="container">
            <div className="section-top-row">
              <div>
                <span className="section-eyebrow">{guide.title}</span>
                <h2 id="dept-services-heading" className="section-heading">
                  {ui.guideDeptServicesHeading}
                </h2>
              </div>
              {areaMeta.serviceCountLabel && (
                <span className="practice-count-badge">
                  {areaMeta.serviceCountLabel}
                </span>
              )}
            </div>

            <ol className="dept-services-grid">
              {guide.services.map((service, index) => (
                <li key={service.title} className="dept-service-card">
                  <span className="dept-service-num ltr-num" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="dept-service-title">{service.title}</h3>
                  <p className="dept-service-text">{service.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Steps + Interactive Document Checklist */}
      <section
        className={`guide-content-section${
          isDepartment ? " guide-content-tinted" : ""
        }`}
      >
        <div className="container guide-main-grid">
          <div className="guide-steps-col">
            <h2 className="section-heading guide-section-title">
              {isDepartment
                ? ui.guideDeptStepsHeading
                : ui.guideTortStepsHeading}
            </h2>
            <ol className="guide-steps-list">
              {guide.workflowSteps.map((step, index) => (
                <li key={step.title} className="guide-step-card">
                  <span className="guide-step-num ltr-num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="guide-step-title">{step.title}</h3>
                    <p className="guide-step-text">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside
            className="guide-checklist-card"
            aria-labelledby="checklist-heading"
          >
            <div className="checklist-head">
              <div className="checklist-title-row">
                <FileText size={20} aria-hidden="true" />
                <h2 id="checklist-heading" className="checklist-title">
                  {ui.guideChecklistHeading}
                </h2>
              </div>
              <span className="checklist-count ltr-num">
                {checkedDocs.length} / {guide.documents.length}
              </span>
            </div>
            <p className="checklist-sub">{ui.guideChecklistSub}</p>

            <ul className="checklist-items">
              {guide.documents.map((doc) => {
                const isChecked = checkedDocs.includes(doc);
                return (
                  <li key={doc}>
                    <button
                      type="button"
                      className={`checklist-btn${isChecked ? " checked" : ""}`}
                      aria-pressed={isChecked}
                      onClick={() => toggleDoc(doc)}
                    >
                      {isChecked ? (
                        <CheckSquare size={18} aria-hidden="true" />
                      ) : (
                        <Square size={18} aria-hidden="true" />
                      )}
                      <span>{doc}</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="checklist-actions">
              <a
                href={guideWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp"
                onClick={() =>
                  trackLeadEvent("whatsapp_click", {
                    source: `checklist_${guide.id}`,
                    lang,
                  })
                }
              >
                <WhatsAppIcon size={17} />
                <span>{ui.sendSummaryWa}</span>
              </a>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGuideEmail}
              >
                <Mail size={17} aria-hidden="true" />
                <span>{ui.transferToEmail}</span>
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Rights & Pitfalls Comparison (For the 5 Tort & Insurance Guides) */}
      {guide.rights && guide.pitfalls && (
        <section className="guide-details-section">
          <div className="container guide-two-col">
            <div className="guide-panel">
              <h2 className="guide-panel-title">{ui.guideRightsHeading}</h2>
              <ul className="guide-bullet-list">
                {guide.rights.map((item) => (
                  <li key={item}>
                    <CheckCircle2
                      size={18}
                      className="guide-icon-ok"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="guide-panel guide-panel-warn">
              <h2 className="guide-panel-title">{ui.guidePitfallsHeading}</h2>
              <ul className="guide-bullet-list">
                {guide.pitfalls.map((item) => (
                  <li key={item}>
                    <AlertTriangle
                      size={18}
                      className="guide-icon-warn"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Per-Page High-Intent GEO FAQ Section (100% Static Crawlable HTML) */}
      {guide.faqs && guide.faqs.length > 0 && (
        <section
          className="dept-faq-band"
          aria-labelledby="dept-faq-heading"
        >
          <div className="container dept-faq-container">
            <h2
              id="dept-faq-heading"
              className="section-heading section-heading-spaced"
            >
              {ui.deptFaqHeading}
            </h2>
            <div className="dept-faq-list">
              {guide.faqs.map((item) => (
                <div key={item.question} className="dept-faq-card">
                  <h3 className="dept-faq-q">{item.question}</h3>
                  <p className="dept-faq-a">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Bottom Consultation Strip */}
      <section className="guide-cta-band">
        <div className="container guide-cta-inner">
          <div className="guide-cta-copy">
            <h2 className="guide-cta-title">{guide.closingTitle}</h2>
            <p className="guide-cta-sub">
              {guide.closingSub} {firm.fullName}
              {lang === "ar" ? "،" : ","} {firm.address}.
            </p>
          </div>
          <div className="guide-cta-buttons">
            <a
              href={firm.phoneHref}
              className="btn btn-primary btn-lg"
              onClick={() =>
                trackLeadEvent("phone_click", {
                  source: `guide_bottom_${guide.id}`,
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
              onClick={handleGuideEmail}
            >
              <Mail size={18} aria-hidden="true" />
              <span>{ui.guideLeaveEmail}</span>
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
