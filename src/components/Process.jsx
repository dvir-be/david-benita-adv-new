import React from "react";
import { useLocale } from "../context/LocaleContext";

export function Process() {
  const { processSteps, ui } = useLocale();

  return (
    <section
      id="process"
      className="process-section"
      aria-labelledby="process-heading"
    >
      <div className="container">
        <div className="process-header">
          <h2 id="process-heading" className="process-heading">
            {ui.processHeading}
          </h2>
          <p className="process-lead">{ui.processLead}</p>
        </div>

        <ol className="process-grid">
          {processSteps.map((step) => (
            <li key={step.number} className="process-card">
              <div className="process-step-top">
                <span className="process-num ltr-num" aria-hidden="true">
                  0{step.number}
                </span>
                <span className="process-rail" aria-hidden="true" />
              </div>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
