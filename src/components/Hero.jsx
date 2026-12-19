import React, { useEffect, useState } from "react";
import { MapPin, Phone, ShieldCheck } from "lucide-react";
import {
  CASE_TYPE_OPTIONS,
  FIRM,
  HERO,
  buildWhatsAppUrl,
  isValidIsraeliPhone,
} from "../data/siteData";
import { WhatsAppIcon } from "./Icons";

export function Hero({ selectedCaseType, onSelectCaseType }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [caseType, setCaseType] = useState(
    selectedCaseType || CASE_TYPE_OPTIONS[0]
  );
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const [lastWaUrl, setLastWaUrl] = useState("");

  useEffect(() => {
    if (selectedCaseType) {
      setCaseType(selectedCaseType);
      setLastWaUrl("");
    }
  }, [selectedCaseType]);

  const handleQuickWhatsApp = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setInvalidField("name");
      setError("אנא הזינו שם מלא כדי שנוכל לחזור אליכם.");
      setLastWaUrl("");
      return;
    }

    if (!trimmedPhone || !isValidIsraeliPhone(trimmedPhone)) {
      setInvalidField("phone");
      setError("אנא הזינו מספר טלפון ישראלי תקין (לדוגמה: 050-624-7777).");
      setLastWaUrl("");
      return;
    }

    setError("");
    setInvalidField("");
    const msg = [
      "שלום עו״ד דוד בניטה,",
      `שם: ${trimmedName}`,
      `טלפון: ${trimmedPhone}`,
      `תחום הפנייה: ${caseType}`,
      "אשמח לבדיקת זכאות וייעוץ ראשוני ללא עלות.",
    ].join("\n");

    const url = buildWhatsAppUrl(msg);
    setLastWaUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const directWaUrl = buildWhatsAppUrl();

  return (
    <section className="hero-section" aria-labelledby="hero-title">
      <div className="container hero-grid">
        {/* Right Column (RTL Start): Headline & Primary CTAs */}
        <div className="hero-copy">
          <div className="hero-badge">
            <ShieldCheck size={17} aria-hidden="true" />
            <span>{HERO.promise}</span>
          </div>

          <div>
            <p className="hero-eyebrow">{HERO.eyebrow}</p>
            <h1 id="hero-title" className="hero-title">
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
        </div>

        {/* Center Column: Real Supreme Court Photograph */}
        <figure className="hero-portrait-card">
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
        </figure>

        {/* Left Column (RTL End): Above-the-Fold Quick Case Triage Card */}
        <form
          className="triage-card"
          onSubmit={handleQuickWhatsApp}
          noValidate
          aria-labelledby="triage-heading"
        >
          <div>
            <h2 id="triage-heading" className="triage-title">
              בדיקת זכאות מהירה
            </h2>
            <p className="triage-subtitle">
              בחרו את סוג הפגיעה והשאירו טלפון לחזרה מהירה:
            </p>
          </div>

          <div className="triage-fields">
            <div>
              <label htmlFor="hero-name" className="sr-only">
                שם מלא
              </label>
              <input
                id="hero-name"
                type="text"
                name="heroName"
                autoComplete="name"
                maxLength={100}
                placeholder="שם מלא"
                value={name}
                aria-invalid={invalidField === "name" ? "true" : undefined}
                aria-describedby={
                  invalidField === "name" && error
                    ? "hero-triage-error"
                    : undefined
                }
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) {
                    setError("");
                    setInvalidField("");
                  }
                  if (lastWaUrl) setLastWaUrl("");
                }}
                className="field-input"
                required
              />
            </div>

            <div>
              <label htmlFor="hero-phone" className="sr-only">
                מספר טלפון
              </label>
              <input
                id="hero-phone"
                type="tel"
                name="heroPhone"
                autoComplete="tel"
                maxLength={30}
                placeholder="050-000-0000"
                value={phone}
                aria-invalid={invalidField === "phone" ? "true" : undefined}
                aria-describedby={
                  invalidField === "phone" && error
                    ? "hero-triage-error"
                    : undefined
                }
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (error) {
                    setError("");
                    setInvalidField("");
                  }
                  if (lastWaUrl) setLastWaUrl("");
                }}
                className="field-input field-input-ltr"
                required
              />
            </div>

            <div>
              <label htmlFor="hero-area" className="sr-only">
                תחום הפנייה
              </label>
              <select
                id="hero-area"
                name="heroArea"
                value={caseType}
                onChange={(e) => {
                  setCaseType(e.target.value);
                  onSelectCaseType(e.target.value);
                  if (lastWaUrl) setLastWaUrl("");
                }}
                className="field-select"
              >
                {CASE_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div aria-live="assertive" aria-atomic="true">
              {error && (
                <p id="hero-triage-error" className="triage-error">
                  {error}
                </p>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-whatsapp triage-btn">
            <WhatsAppIcon size={18} />
            <span>שלח בוואטסאפ</span>
          </button>

          <div aria-live="polite" aria-atomic="true">
            {lastWaUrl && (
              <p className="triage-helper">
                חלון הוואטסאפ לא נפתח?{" "}
                <a href={lastWaUrl} target="_blank" rel="noopener noreferrer">
                  לחצו כאן לשליחה ישירה
                </a>
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
