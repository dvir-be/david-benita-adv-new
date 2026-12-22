import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, BookOpen, ChevronDown } from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { useLocale } from "../context/LocaleContext";
import { ACCORDION_TRANSITION } from "../lib/motion";

export function FAQ({ onOpenArticle }) {
  const { lang, faqItems, articles, ui } = useLocale();
  const [openIndex, setOpenIndex] = useState(0);
  const articleList = Object.values(articles);

  const toggleIndex = (idx) => {
    setOpenIndex((current) => (current === idx ? -1 : idx));
  };

  const handleArticleClick = (e, articleId) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpenArticle?.(articleId);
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

        {/* Focused Answer-First Guides Strip (Links all 3 deep guides from Home) */}
        <div className="guides-strip" aria-labelledby="guides-strip-heading">
          <div className="guides-strip-head">
            <BookOpen size={18} aria-hidden="true" />
            <h3 id="guides-strip-heading" className="guides-strip-title">
              {ui.guidesStripHeading}
            </h3>
          </div>
          <div className="guides-strip-grid">
            {articleList.map((article) => (
              <a
                key={article.id}
                href={buildRoutePath(lang, null, article.id)}
                className="guide-strip-card"
                onClick={(e) => handleArticleClick(e, article.id)}
              >
                <span className="related-guide-badge">{article.badge}</span>
                <span className="guide-strip-name">{article.title}</span>
                <span className="related-guide-cta">
                  <span>{ui.relatedArticleCta}</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
