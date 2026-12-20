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
        <div className="process-header">
          <h2 id="process-heading" className="process-heading">
            איך התהליך עובד?
          </h2>
          <p className="process-lead">
            ארבעה שלבים ברורים מפגישת הייעוץ הראשונה ועד להשלמת ההליך מול
            הרשויות, חברות הביטוח או בית המשפט, בליווי אישי של עו״ד דוד בניטה.
          </p>
        </div>

        <ol className="process-grid">
          {PROCESS_STEPS.map((step) => (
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
