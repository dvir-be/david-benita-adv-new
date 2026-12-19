import React from "react";
import { ArrowLeft, BookOpen } from "lucide-react";
import { FIRM, PRACTICE_AREAS } from "../data/siteData";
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
              תחומי התמחות ומדריכי זכויות
            </h2>
            <p className="section-sub-lead">
              לחצו על כל תחום לפתיחת מדריך מעשי מלא, רשימת מסמכים וצעדים
              ראשונים.
            </p>
          </div>

          <a href={FIRM.phoneHref} className="instant-call-link">
            <span>ייעוץ טלפוני מיידי:</span>
            <span className="ltr-num">{FIRM.phoneDisplay}</span>
          </a>
        </div>

        <div className="practice-grid">
          {PRACTICE_AREAS.map((area) => (
            <article key={area.id} className="practice-card-slot">
              <div className="practice-card">
                <div>
                  <div className="practice-card-head">
                    <span className="practice-icon-box">
                      <PracticeIcon name={area.icon} size={22} />
                    </span>
                    <h3 className="practice-card-title">{area.title}</h3>
                  </div>
                  <p className="practice-card-text">{area.summary}</p>
                </div>

                <div className="practice-card-actions">
                  <button
                    type="button"
                    className="practice-trigger"
                    onClick={() => onOpenGuide(area.id)}
                  >
                    <span className="practice-trigger-label">
                      <BookOpen size={16} aria-hidden="true" />
                      <span>מדריך מלא, מסמכים וזכויות</span>
                    </span>
                    <ArrowLeft size={17} aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    className="practice-quick-link"
                    onClick={() => handleQuickConsult(area.title)}
                  >
                    בדיקת זכאות מהירה בתחום זה
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
