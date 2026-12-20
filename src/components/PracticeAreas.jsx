import React from "react";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import {
  DEPARTMENT_AREAS,
  FIRM,
  TORT_INSURANCE_AREAS,
} from "../data/siteData";
import { PracticeIcon } from "./Icons";

export function PracticeAreas({ onSelectCaseType, onOpenGuide }) {
  const handleQuickConsult = (areaTitle) => {
    onSelectCaseType(areaTitle);
    const contactEl = document.getElementById("contact");
    if (contactEl) {
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      contactEl.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
      });
    }
    const nameInput = document.getElementById("f-name");
    if (nameInput) {
      nameInput.focus({ preventScroll: true });
    }
  };

  return (
    <section
      id="practice-areas"
      className="practice-section"
      aria-labelledby="practice-heading"
    >
      <div className="container">
        <div className="section-top-row">
          <div>
            <h2 id="practice-heading" className="section-heading">
              תחומי ההתמחות של משרדנו
            </h2>
            <p className="section-sub-lead">
              שלוש מחלקות הליבה של המשרד. בחרו מחלקה לפתיחת פירוט מלא של תחומי
              הפעילות, רשימת המסמכים ותיאום פגישת ייעוץ.
            </p>
          </div>

          <a href={FIRM.phoneHref} className="instant-call-link">
            <span>לתיאום פגישת ייעוץ:</span>
            <span className="ltr-num">{FIRM.phoneDisplay}</span>
          </a>
        </div>

        {/* Primary Band: Three Flagship Office Departments */}
        <div className="practice-grid">
          {DEPARTMENT_AREAS.map((area) => (
            <article key={area.id} className="practice-card-slot">
              <div className="practice-card practice-card-flagship">
                <div className="practice-card-body">
                  <div className="practice-card-top">
                    <span className="practice-icon-box">
                      <PracticeIcon name={area.icon} size={22} />
                    </span>
                    <span className="practice-count-badge">
                      {area.serviceCountLabel}
                    </span>
                  </div>

                  <h3 className="practice-card-title">{area.title}</h3>
                  <p className="practice-card-motto">{area.subtitle}</p>
                  <p className="practice-card-text">{area.summary}</p>

                  <ul
                    className="practice-highlights"
                    aria-label={`שירותים מרכזיים ב${area.title}`}
                  >
                    {area.highlights.map((item) => (
                      <li key={item}>
                        <Check size={15} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="practice-card-actions">
                  <button
                    type="button"
                    className="practice-trigger"
                    onClick={() => onOpenGuide(area.id)}
                  >
                    <span className="practice-trigger-label">
                      <BookOpen size={16} aria-hidden="true" />
                      <span>למידע נוסף ופירוט המחלקה</span>
                    </span>
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="practice-quick-link"
                    onClick={() => handleQuickConsult(area.title)}
                  >
                    לתיאום פגישת ייעוץ במחלקה זו
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Secondary Companion Band: Additional Tort & Insurance Areas */}
        <div
          className="secondary-practice-box"
          aria-labelledby="secondary-areas-heading"
        >
          <div className="secondary-practice-head">
            <div>
              <span className="secondary-practice-eyebrow">
                תחומי עיסוק נוספים במשרד
              </span>
              <h3 id="secondary-areas-heading" className="secondary-practice-title">
                ייצוג בתביעות נזיקין, תאונות וחברות ביטוח
              </h3>
            </div>
            <p className="secondary-practice-sub">
              לצד מחלקות הליבה, משרדנו מעניק ליווי וייצוג משפטי גם בתחומים
              הבאים:
            </p>
          </div>

          <div className="secondary-areas-grid">
            {TORT_INSURANCE_AREAS.map((area) => (
              <article key={area.id} className="secondary-area-card">
                <div className="secondary-area-top">
                  <span className="secondary-area-icon">
                    <PracticeIcon name={area.icon} size={18} />
                  </span>
                  <h4 className="secondary-area-title">{area.title}</h4>
                </div>

                <p className="secondary-area-text">{area.summary}</p>

                <div className="secondary-area-actions">
                  <button
                    type="button"
                    className="secondary-area-link"
                    onClick={() => onOpenGuide(area.id)}
                  >
                    <span>מדריך וזכויות</span>
                    <ArrowLeft size={15} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="secondary-area-consult"
                    onClick={() => handleQuickConsult(area.title)}
                  >
                    תיאום ייעוץ
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
