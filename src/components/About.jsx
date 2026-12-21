import React from "react";
import { useLocale } from "../context/LocaleContext";
import { ValueIcon } from "./Icons";

export function About() {
  const { about } = useLocale();

  return (
    <section
      id="about"
      className="about-section"
      aria-labelledby="about-heading"
    >
      <div className="container about-grid">
        <div className="about-copy">
          <span className="section-eyebrow">{about.eyebrow}</span>
          <h2 id="about-heading" className="section-heading">
            {about.title}
          </h2>
          {about.paragraphs.map((paragraph, idx) => (
            <p key={idx} className="about-p">
              {paragraph}
            </p>
          ))}
          <p className="about-p-emphasis">{about.closingParagraph}</p>
          {about.secondaryNote && (
            <p className="about-secondary-note">{about.secondaryNote}</p>
          )}
        </div>

        <div className="about-values-wrap">
          <h3 className="about-why-heading">{about.whyTitle}</h3>
          <ul className="values-grid" aria-label={about.whyTitle}>
            {about.values.map((item) => (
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
