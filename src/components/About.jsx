import React from "react";
import { ABOUT } from "../data/siteData";
import { ValueIcon } from "./Icons";

export function About() {
  return (
    <section
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="container about-grid">
        <div className="about-copy">
          <span className="section-eyebrow">{ABOUT.eyebrow}</span>
          <h2 id="about-heading" className="section-heading">
            {ABOUT.title}
          </h2>
          {ABOUT.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="about-p">
              {paragraph}
            </p>
          ))}
          <p className="about-p-emphasis">{ABOUT.closingParagraph}</p>
          {ABOUT.secondaryNote && (
            <p className="about-secondary-note">{ABOUT.secondaryNote}</p>
          )}
        </div>

        <div className="about-values-wrap">
          <h3 className="about-why-heading">{ABOUT.whyTitle}</h3>
          <ul className="values-grid" aria-label={ABOUT.whyTitle}>
            {ABOUT.values.map((item) => (
              <li key={item.label} className="value-card">
                <ValueIcon name={item.icon} size={20} />
                <span className="value-card-label">{item.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
