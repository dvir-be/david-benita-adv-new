import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Clock,
  FileText,
  Mail,
  Phone,
  Square,
} from "lucide-react";
import { FIRM, PRACTICE_AREAS, buildWhatsAppUrl } from "../data/siteData";
import { PRACTICE_GUIDES } from "../data/practiceGuides";
import { VIEW_TRANSITION } from "../lib/motion";
import { PracticeIcon, WhatsAppIcon } from "./Icons";

export function PracticeGuideView({
  guideId,
  onSelectGuide,
  onBackHome,
  onConsultWithSummary,
}) {
  const guide = PRACTICE_GUIDES[guideId] || PRACTICE_GUIDES["work-accidents"];
  const areaMeta =
    PRACTICE_AREAS.find((a) => a.id === guide.id) || PRACTICE_AREAS[0];
  const [checkedDocs, setCheckedDocs] = useState([]);
  const [lastWaUrl, setLastWaUrl] = useState("");
  const headingRef = useRef(null);

  useEffect(() => {
    setCheckedDocs([]);
    setLastWaUrl("");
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
    setLastWaUrl("");
  };

  const buildChecklistNotes = () => {
    if (checkedDocs.length === 0) {
      return `פנייה בעקבות קריאת המדריך בנושא ${guide.title}. אשמח לבדיקת זכאות ראשונית.`;
    }
    return [
      `פנייה בנושא ${guide.title}.`,
      "מסמכים שכבר קיימים ברשותי:",
      ...checkedDocs.map((d) => `- ${d}`),
    ].join("\n");
  };

  const handleGuideWhatsApp = () => {
    const msg = [
      "שלום עו״ד דוד בניטה,",
      buildChecklistNotes(),
    ].join("\n");
    const url = buildWhatsAppUrl(msg);
    setLastWaUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleGuideEmail = () => {
    onConsultWithSummary({
      caseType: guide.title,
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
      {/* Top Breadcrumb + Practice Switcher Bar */}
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
            aria-label="מעבר בין מדריכי תחומי ההתמחות"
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

      {/* Executive Dark Guide Hero */}
      <section className="guide-hero">
        <div className="container guide-hero-inner">
          <div className="guide-hero-copy">
            <div className="guide-hero-badge">
              <PracticeIcon name={areaMeta.icon} size={18} />
              <span>מדריך משפטי מעשי</span>
            </div>

            <h1
              ref={headingRef}
              tabIndex={-1}
              className="guide-title"
            >
              {guide.title}
            </h1>
            <p className="guide-subtitle">{guide.subtitle}</p>
            <p className="guide-lead">{guide.lead}</p>

            <div className="guide-deadline-box">
              <Clock size={18} aria-hidden="true" />
              <p>{guide.timeLimitNote}</p>
            </div>

            <div className="hero-actions">
              <a href={FIRM.phoneHref} className="btn btn-primary btn-lg">
                <Phone size={18} aria-hidden="true" />
                <span>ייעוץ מיידי:</span>
                <span className="ltr-num">{FIRM.phoneDisplay}</span>
              </a>

              <button
                type="button"
                className="btn btn-whatsapp btn-lg"
                onClick={handleGuideWhatsApp}
              >
                <WhatsAppIcon size={18} />
                <span>שלח פנייה בנושא בוואטסאפ</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Level 2 Body: Steps + Interactive Document Checklist */}
      <section className="guide-content-section">
        <div className="container guide-main-grid">
          <div className="guide-steps-col">
            <h2 className="section-heading guide-section-title">
              מה חשוב לעשות עכשיו?
            </h2>
            <ol className="guide-steps-list">
              {guide.immediateSteps.map((step, index) => (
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
              בניטה:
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
              <button
                type="button"
                className="btn btn-whatsapp"
                onClick={handleGuideWhatsApp}
              >
                <WhatsAppIcon size={17} />
                <span>שלח סיכום בוואטסאפ</span>
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleGuideEmail}
              >
                <Mail size={17} aria-hidden="true" />
                <span>העבר לטופס המייל</span>
              </button>
            </div>

            <div aria-live="polite" aria-atomic="true">
              {lastWaUrl && (
                <p className="triage-helper">
                  חלון הוואטסאפ לא נפתח?{" "}
                  <a
                    href={lastWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    לחצו כאן לשליחה ישירה
                  </a>
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* Rights & Pitfalls Comparison */}
      <section className="guide-details-section">
        <div className="container guide-two-col">
          <div className="guide-panel">
            <h2 className="guide-panel-title">זכויות וראשי נזק מרכזיים</h2>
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
            <h2 className="guide-panel-title">טעויות נפוצות שכדאי להימנע מהן</h2>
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

      {/* Bottom Guide Consultation Strip */}
      <section className="guide-cta-band">
        <div className="container guide-cta-inner">
          <div>
            <h2 className="guide-cta-title">
              רוצים לבדוק את הזכאות שלכם בנושא {guide.title}?
            </h2>
            <p className="guide-cta-sub">
              ייעוץ ראשוני ללא עלות וללא התחייבות במשרד עו״ד דוד בניטה,{" "}
              {FIRM.address}.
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
