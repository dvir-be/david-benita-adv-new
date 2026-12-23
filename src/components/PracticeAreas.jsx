import React from "react";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { useLocale } from "../context/LocaleContext";
import { trackLeadEvent } from "../lib/analytics";
import { PracticeIcon } from "./Icons";

export function PracticeAreas({ onSelectCaseType, onOpenGuide }) {
  const { lang, firm, departmentAreas, tortInsuranceAreas, ui } = useLocale();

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

  const handleGuideLinkClick = (e, areaId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenGuide(areaId);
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
              {ui.practiceHeading}
            </h2>
            <p className="section-sub-lead">{ui.practiceSubLead}</p>
          </div>

          <a href={firm.phoneHref} className="instant-call-link"
            onClick={() => trackLeadEvent("phone_click", { source: "practice_areas", lang })}>
            <span>{ui.scheduleCallLabel}</span>
            <span className="ltr-num">{firm.phoneDisplay}</span>
          </a>
        </div>

        {/* Primary Band: Three Flagship Office Departments */}
        <div className="practice-grid">
          {departmentAreas.map((area) => {
            const areaHref = buildRoutePath(lang, area.id);
            return (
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
                      aria-label={`${ui.deptServicesAriaPrefix} ${area.title}`}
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
                    <a
                      href={areaHref}
                      className="practice-trigger"
                      onClick={(e) => handleGuideLinkClick(e, area.id)}
                    >
                      <span className="practice-trigger-label">
                        <BookOpen size={16} aria-hidden="true" />
                        <span>{ui.deptMoreBtn}</span>
                      </span>
                      <ArrowLeft size={17} aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      className="practice-quick-link"
                      onClick={() => handleQuickConsult(area.title)}
                    >
                      {ui.deptConsultLink}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Secondary Companion Band: Additional Tort & Insurance Areas */}
        <div
          className="secondary-practice-box"
          aria-labelledby="secondary-areas-heading"
        >
          <div className="secondary-practice-head">
            <div>
              <span className="secondary-practice-eyebrow">
                {ui.secondaryEyebrow}
              </span>
              <h3
                id="secondary-areas-heading"
                className="secondary-practice-title"
              >
                {ui.secondaryHeading}
              </h3>
            </div>
            <p className="secondary-practice-sub">{ui.secondarySub}</p>
          </div>

          <div className="secondary-areas-grid">
            {tortInsuranceAreas.map((area) => {
              const areaHref = buildRoutePath(lang, area.id);
              return (
                <article key={area.id} className="secondary-area-card">
                  <div className="secondary-area-top">
                    <span className="secondary-area-icon">
                      <PracticeIcon name={area.icon} size={18} />
                    </span>
                    <h4 className="secondary-area-title">{area.title}</h4>
                  </div>

                  <p className="secondary-area-text">{area.summary}</p>

                  <div className="secondary-area-actions">
                    <a
                      href={areaHref}
                      className="secondary-area-link"
                      onClick={(e) => handleGuideLinkClick(e, area.id)}
                    >
                      <span>{ui.secondaryGuideBtn}</span>
                      <ArrowLeft size={15} aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      className="secondary-area-consult"
                      onClick={() => handleQuickConsult(area.title)}
                    >
                      {ui.secondaryConsultBtn}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
