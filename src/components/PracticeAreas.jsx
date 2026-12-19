import React from "react";
import { ArrowLeft } from "lucide-react";
import { FIRM, PRACTICE_AREAS } from "../data/siteData";
import { PracticeIcon } from "./Icons";

export function PracticeAreas({ onSelectCaseType }) {
  const handleSelectArea = (areaTitle) => {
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
            <span className="section-eyebrow">ייצוג משפטי ממוקד תוצאות</span>
            <h2 id="practice-heading" className="section-heading">
              תחומי התמחות
            </h2>
          </div>

          <a href={FIRM.phoneHref} className="instant-call-link">
            <span>ייעוץ טלפוני מיידי:</span>
            <span className="ltr-num">{FIRM.phoneDisplay}</span>
          </a>
        </div>

        <div className="practice-grid">
          {PRACTICE_AREAS.map((area) => (
            <article key={area.id} className="practice-card">
              <div>
                <div className="practice-card-head">
                  <span className="practice-icon-box">
                    <PracticeIcon name={area.icon} size={22} />
                  </span>
                  <h3 className="practice-card-title">{area.title}</h3>
                </div>
                <p className="practice-card-text">{area.summary}</p>
              </div>

              <button
                type="button"
                className="practice-trigger"
                onClick={() => handleSelectArea(area.title)}
              >
                <span>בדיקת זכאות בתחום זה</span>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
