import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLocale } from "../context/LocaleContext";
import { ACCORDION_TRANSITION } from "../lib/motion";

export function FAQ() {
  const { faqItems, ui } = useLocale();
  const [openIndex, setOpenIndex] = useState(0);

  const toggleIndex = (idx) => {
    setOpenIndex((current) => (current === idx ? -1 : idx));
  };

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="container faq-container">
        <h2
          id="faq-heading"
          className="section-heading section-heading-spaced"
        >
          {ui.faqHeading}
        </h2>

        <div className="faq-list">
          {faqItems.map((item, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `faq-trigger-${idx}`;
            const panelId = `faq-panel-${idx}`;
            return (
              <div
                key={item.question}
                className={`faq-item${isOpen ? " open" : ""}`}
              >
                <h3 className="faq-heading">
                  <button
                    id={buttonId}
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={isOpen ? panelId : undefined}
                    onClick={() => toggleIndex(idx)}
                  >
                    <span className="faq-question">{item.question}</span>
                    <ChevronDown
                      size={21}
                      className="faq-chevron"
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="faq-panel-wrap"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                    >
                      <div className="faq-panel">
                        <p>{item.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
