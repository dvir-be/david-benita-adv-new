import React from "react";
import { PROCESS_STEPS } from "../data/siteData";

export function Process() {
  return (
    <section
      id="process"
      className="process-section"
      aria-labelledby="process-heading"
    >
      <div className="container">
        <h2
          id="process-heading"
          className="section-heading section-heading-spaced"
        >
          איך התהליך עובד?
        </h2>

        <ol className="process-grid">
          {PROCESS_STEPS.map((step) => (
            <li key={step.number} className="process-card">
              <span className="process-num ltr-num" aria-hidden="true">
                {step.number}
              </span>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
