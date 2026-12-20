import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckSquare,
  FileText,
  Mail,
  Phone,
  Square,
} from "lucide-react";
import { FIRM, PRACTICE_AREAS, buildWhatsAppUrl } from "../data/siteData";
import { DEFAULT_GUIDE_ID, PRACTICE_GUIDES } from "../data/practiceGuides";
import { VIEW_TRANSITION } from "../lib/motion";
import { PracticeIcon, WhatsAppIcon } from "./Icons";

export function PracticeGuideView({
  guideId,
  onSelectGuide,
  onBackHome,
  onConsultWithSummary,
}) {
  const guide = PRACTICE_GUIDES[guideId] || PRACTICE_GUIDES[DEFAULT_GUIDE_ID];
  const areaMeta =
    PRACTICE_AREAS.find((a) => a.id === guide.id) || PRACTICE_AREAS[0];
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
  }, [guide.id]);

  const toggleDoc = (docLabel) => {
    setCheckedDocs((prev) =>
      prev.includes(docLabel)
        ? prev.filter((d) => d !== docLabel)
        : [...prev, docLabel]
    );
  };

  const buildChecklistNotes = () => {
    if (checkedDocs.length === 0) {
      return `פנייה בנושא ${guide.title}. אשמח לתאם פגישת ייעוץ ולקבל פרטים נוספים.`;
    }
    return [
      `פנייה בנושא ${guide.title}.`,
      "מסמכים שכבר קיימים ברשותי:",
      ...checkedDocs.map((d) => `- ${d}`),
      "אשמח לתאם פגישת ייעוץ ולקבל פרטים נוספים.",
    ].join("\n");
  };

  const guideWaUrl = buildWhatsAppUrl(
    ["שלום עו״ד דוד בניטה,", buildChecklistNotes()].join("\n")
  );

  const handleGuideEmail = () => {
    onConsultWithSummary({
      caseType: guide.caseType,
      notes: buildChecklistNotes(),
    });
  };

  return (
    <motion.div
      key={guide.id}
      className="guide-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={VIEW_TRANSITION}
    >
      {/* Top Breadcrumb + Department Switcher Bar */}
      <div className="guide-topbar">
        <div className="container guide-topbar-inner">
          <button
            type="button"
            className="guide-back-btn"
            onClick={onBackHome}
          >
            <ArrowRight size={17} aria-hidden="true" />
            <span>חזרה לעמוד הראשי</span>
          </button>

          <nav
            className="guide-switcher"
            aria-label="מעבר בין מחלקות המשרד"
          >
            {PRACTICE_AREAS.map((area) => {
              const isCurrent = area.id === guide.id;
              return (
                <button
                  key={area.id}
                  type="button"
                  className={`guide-switch-pill${isCurrent ? " active" : ""}`}
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => onSelectGuide(area.id)}
                >
                  {area.title}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Executive Dark Department Hero */}
      <section className="guide-hero">
        <div className="container guide-hero-inner">
          <div className="guide-hero-copy">
            <div className="guide-hero-badge">
              <PracticeIcon name={areaMeta.icon} size={18} />
              <span>מחלקה מקצועית במשרד</span>
            </div>

            <h1 ref={headingRef} tabIndex={-1} className="guide-title">
              {guide.title}
            </h1>
            <p className="guide-subtitle">{guide.subtitle}</p>

            <div className="guide-intro-paragraphs">
              {guide.introParagraphs.map((paragraph, idx) => (
                <p key={idx} className="guide-lead">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="hero-actions">
              <a href={FIRM.phoneHref} className="btn btn-primary btn-lg">
                <Phone size={18} aria-hidden="true" />
                <span>לתיאום פגישת ייעוץ:</span>
                <span className="ltr-num">{FIRM.phoneDisplay}</span>
              </a>

              <a
                href={guideWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-whatsapp btn-lg"
              >
                <WhatsAppIcon size={18} />
                <span>שלח פנייה בנושא בוואטסאפ</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Department Services Grid (Exact Verbatim Services from PDF) */}
      <section
        className="guide-services-section"
        aria-labelledby="dept-services-heading"
      >
        <div className="container">
          <div className="section-top-row">
            <div>
              <span className="section-eyebrow">{guide.title}</span>
              <h2 id="dept-services-heading" className="section-heading">
                תחומי פעילות המחלקה
              </h2>
            </div>
            <span className="practice-count-badge">
              {areaMeta.serviceCountLabel}
            </span>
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

      {/* Workflow Steps + Interactive Document Checklist */}
      <section className="guide-content-section guide-content-tinted">
        <div className="container guide-main-grid">
          <div className="guide-steps-col">
            <h2 className="section-heading guide-section-title">
              שלבי הטיפול במחלקה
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
                  רשימת מסמכים להכנה
                </h2>
              </div>
              <span className="checklist-count ltr-num">
                {checkedDocs.length} / {guide.documents.length}
              </span>
            </div>
            <p className="checklist-sub">
              סמנו מה כבר יש ברשותכם, ותוכלו להעביר את הסיכום ישירות לעו״ד דוד
              בניטה לקראת פגישת הייעוץ:
            </p>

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
              >
                <WhatsAppIcon size={17} />
                <span>שלח סיכום בוואטסאפ</span>
              </a>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGuideEmail}
              >
                <Mail size={17} aria-hidden="true" />
                <span>העבר לטופס המייל</span>
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* Bottom Department Consultation Strip */}
      <section className="guide-cta-band">
        <div className="container guide-cta-inner">
          <div className="guide-cta-copy">
            <h2 className="guide-cta-title">{guide.closingTitle}</h2>
            <p className="guide-cta-sub">
              {guide.closingSub} {FIRM.fullName}, {FIRM.address}.
            </p>
          </div>
          <div className="guide-cta-buttons">
            <a href={FIRM.phoneHref} className="btn btn-primary btn-lg">
              <Phone size={18} aria-hidden="true" />
              <span className="ltr-num">{FIRM.phoneDisplay}</span>
            </a>
            <button
              type="button"
              className="btn btn-secondary-outline btn-lg"
              onClick={handleGuideEmail}
            >
              <Mail size={18} aria-hidden="true" />
              <span>השאירו פרטים במייל</span>
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
