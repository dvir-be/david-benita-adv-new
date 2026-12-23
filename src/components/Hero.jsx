import React from "react";
import { motion } from "framer-motion";
import { BookOpen, MapPin, Phone, ShieldCheck } from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { buildWhatsAppUrl } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { HERO_ENTRANCE } from "../lib/motion";
import { trackLeadEvent } from "../lib/analytics";
import { WhatsAppIcon } from "./Icons";
import { CaseWizard } from "./CaseWizard";

export function Hero({
  isSsr = false,
  selectedCaseType,
  onSelectCaseType,
  onProceedToEmail,
}) {
  const { lang, firm, hero, ui } = useLocale();
  const directWaUrl = buildWhatsAppUrl(null, firm.whatsappDefaultText);

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container hero-grid">
        {/* Right Column (RTL Start): Headline & Primary CTAs */}
        <motion.div
          className="hero-copy"
          initial={isSsr ? false : { opacity: 0.94, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={HERO_ENTRANCE}
        >
          <div className="hero-badge">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>{hero.promise}</span>
          </div>

          <div>
            <p className="hero-eyebrow">{hero.eyebrow}</p>
            <h1 id="hero-title" tabIndex={-1} className="hero-title">
              {hero.headline}
            </h1>
          </div>

          <p className="hero-description">{hero.description}</p>

          <div className="hero-actions">
            <a
              href={firm.phoneHref}
              className="btn btn-primary btn-lg"
              onClick={() =>
                trackLeadEvent("phone_click", { source: "hero", lang })
              }
            >
              <Phone size={18} aria-hidden="true" />
              <span>{ui.callNow}</span>
              <span className="ltr-num">{firm.phoneDisplay}</span>
            </a>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-lg"
              onClick={() =>
                trackLeadEvent("whatsapp_click", { source: "hero", lang })
              }
            >
              <WhatsAppIcon size={18} />
              <span>{ui.whatsappHero}</span>
            </a>
          </div>
          <a className="hero-guides-link" href={buildRoutePath(lang, "guides")}>
            <BookOpen size={18} aria-hidden="true" /> {ui.allGuides}
          </a>
        </motion.div>

        {/* Center Column: Real Supreme Court Photograph */}
        <motion.figure
          className="hero-portrait-card"
          initial={isSsr ? false : { opacity: 0.94, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...HERO_ENTRANCE, delay: 0.06 }}
        >
          <div className="hero-portrait-media">
            <picture>
              <source
                srcSet="/img/david-benita-court.webp"
                type="image/webp"
              />
              <img
                src="/img/david-benita-court.jpg"
                alt={hero.photoCaption}
                width="1100"
                height="938"
                loading="eager"
                fetchpriority="high"
              />
            </picture>
          </div>
          <figcaption className="hero-portrait-caption">
            <MapPin size={15} aria-hidden="true" />
            <span>{hero.photoCaption}</span>
          </figcaption>
        </motion.figure>

        {/* Left Column (RTL End): Interactive 3-Step Eligibility Wizard */}
        <motion.div
          className="hero-wizard-wrap"
          initial={isSsr ? false : { opacity: 0.94, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...HERO_ENTRANCE, delay: 0.12 }}
        >
          <CaseWizard
            selectedCaseType={selectedCaseType}
            onSelectCaseType={onSelectCaseType}
            onProceedToEmail={onProceedToEmail}
          />
        </motion.div>
      </div>
    </section>
  );
}
