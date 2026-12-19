import React from "react";
import { motion } from "framer-motion";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import { FIRM, HERO, buildWhatsAppUrl } from "../data/siteData";
import { HERO_ENTRANCE } from "../lib/motion";
import { WhatsAppIcon } from "./Icons";
import { CaseWizard } from "./CaseWizard";

export function Hero({
  selectedCaseType,
  onSelectCaseType,
  onProceedToEmail,
}) {
  const directWaUrl = buildWhatsAppUrl();

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container hero-grid">
        {/* Right Column (RTL Start): Headline & Primary CTAs */}
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0.92, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={HERO_ENTRANCE}
        >
          <div className="hero-badge">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>{HERO.promise}</span>
          </div>

          <div>
            <p className="hero-eyebrow">{HERO.eyebrow}</p>
            <h1 id="hero-title" tabIndex={-1} className="hero-title">
              {HERO.headline}
            </h1>
          </div>

          <p className="hero-description">{HERO.description}</p>

          <div className="hero-actions">
            <a href={FIRM.phoneHref} className="btn btn-primary btn-lg">
              <Phone size={18} aria-hidden="true" />
              <span>חייגו עכשיו:</span>
              <span className="ltr-num">{FIRM.phoneDisplay}</span>
            </a>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp btn-lg"
            >
              <WhatsAppIcon size={18} />
              <span>פנייה מהירה בוואטסאפ</span>
            </a>
          </div>
        </motion.div>

        {/* Center Column: Real Supreme Court Photograph */}
        <motion.figure
          className="hero-portrait-card"
          initial={{ opacity: 0.92, scale: 0.985 }}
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
                alt="עו״ד דוד בניטה בבית המשפט העליון בירושלים"
                width="1100"
                height="938"
                loading="eager"
                fetchpriority="high"
              />
            </picture>
          </div>
          <figcaption className="hero-portrait-caption">
            <MapPin size={15} aria-hidden="true" />
            <span>{HERO.photoCaption}</span>
          </figcaption>
        </motion.figure>

        {/* Left Column (RTL End): Interactive 3-Step Eligibility Wizard */}
        <motion.div
          className="hero-wizard-wrap"
          initial={{ opacity: 0.92, y: 12 }}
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
