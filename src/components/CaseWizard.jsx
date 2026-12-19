import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Mail } from "lucide-react";
import {
  CASE_TYPE_OPTIONS,
  buildWhatsAppUrl,
  isValidIsraeliPhone,
} from "../data/siteData";
import {
  WIZARD_MEDICAL_OPTIONS,
  WIZARD_TIMING_OPTIONS,
} from "../data/practiceGuides";
import { STEP_TRANSITION } from "../lib/motion";
import { WhatsAppIcon } from "./Icons";

const WIZARD_VARIANTS = {
  enter: (dir) => ({ opacity: 0, x: dir * -14 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir * 14 }),
};

export function CaseWizard({
  selectedCaseType,
  onSelectCaseType,
  onProceedToEmail,
}) {
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [caseType, setCaseType] = useState(
    selectedCaseType || CASE_TYPE_OPTIONS[0]
  );
  const [timing, setTiming] = useState(WIZARD_TIMING_OPTIONS[0]);
  const [medical, setMedical] = useState(WIZARD_MEDICAL_OPTIONS[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const [lastWaUrl, setLastWaUrl] = useState("");

  useEffect(() => {
    if (selectedCaseType) {
      setCaseType(selectedCaseType);
      setLastWaUrl("");
    }
  }, [selectedCaseType]);

  const goToStep = (nextStep) => {
    setDirection(nextStep > step ? 1 : -1);
    setError("");
    setInvalidField("");
    setStep(nextStep);
  };

  const handlePickArea = (option) => {
    setCaseType(option);
    onSelectCaseType(option);
    setLastWaUrl("");
    goToStep(2);
  };

  const buildStructuredSummary = () => {
    return [
      `תחום הפנייה: ${caseType}`,
      `מועד האירוע: ${timing}`,
      `תיעוד רפואי: ${medical}`,
    ].join("\n");
  };

  const validateContactStep = () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setInvalidField("name");
      setError("אנא הזינו שם מלא כדי שנוכל לחזור אליכם.");
      setLastWaUrl("");
      return false;
    }

    if (!trimmedPhone || !isValidIsraeliPhone(trimmedPhone)) {
      setInvalidField("phone");
      setError("אנא הזינו מספר טלפון ישראלי תקין (לדוגמה: 050-624-7777).");
      setLastWaUrl("");
      return false;
    }

    setError("");
    setInvalidField("");
    return true;
  };

  const handleQuickWhatsApp = (e) => {
    e.preventDefault();
    if (!validateContactStep()) return;

    const msg = [
      "שלום עו״ד דוד בניטה,",
      `שם: ${name.trim()}`,
      `טלפון: ${phone.trim()}`,
      buildStructuredSummary(),
      "אשמח לבדיקת זכאות וייעוץ ראשוני ללא עלות.",
    ].join("\n");

    const url = buildWhatsAppUrl(msg);
    setLastWaUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSendToEmailForm = () => {
    onProceedToEmail({
      caseType,
      name: name.trim(),
      phone: phone.trim(),
      notes: buildStructuredSummary(),
    });
  };

  return (
    <div className="triage-card" aria-labelledby="triage-heading">
      <div className="triage-top">
        <div className="triage-head-row">
          <h2 id="triage-heading" className="triage-title">
            בדיקת זכאות מהירה
          </h2>
          <span className="wizard-step-counter ltr-num">
            {step} / 3
          </span>
        </div>

        <div
          className="wizard-progress-track"
          role="progressbar"
          aria-label="התקדמות בבדיקת הזכאות"
          aria-valuenow={step}
          aria-valuemin={1}
          aria-valuemax={3}
        >
          <motion.div
            className="wizard-progress-fill"
            initial={false}
            animate={{ scaleX: step / 3 }}
            transition={STEP_TRANSITION}
          />
        </div>
      </div>

      <div className="wizard-body">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {step === 1 && (
            <motion.div
              key="step-1"
              custom={direction}
              variants={WIZARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={STEP_TRANSITION}
              className="wizard-panel"
            >
              <p className="triage-subtitle">
                שלב 1: באיזה תחום נגרמה הפגיעה?
              </p>
              <div
                className="wizard-pill-grid"
                role="group"
                aria-label="בחירת תחום הפנייה"
              >
                {CASE_TYPE_OPTIONS.map((option) => {
                  const active = caseType === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      className={`wizard-pill${active ? " active" : ""}`}
                      aria-pressed={active}
                      onClick={() => handlePickArea(option)}
                    >
                      <span>{option}</span>
                      {active && <Check size={14} aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="btn btn-primary triage-btn"
                onClick={() => goToStep(2)}
              >
                <span>המשך לשלב הבא</span>
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              custom={direction}
              variants={WIZARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={STEP_TRANSITION}
              className="wizard-panel"
            >
              <p className="triage-subtitle">
                שלב 2: פרטים קצרים על המקרה ({caseType})
              </p>

              <div className="wizard-group">
                <span id="wizard-timing-label" className="wizard-group-label">
                  מתי אירע האירוע?
                </span>
                <div
                  className="wizard-choice-row"
                  role="group"
                  aria-labelledby="wizard-timing-label"
                >
                  {WIZARD_TIMING_OPTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`wizard-chip${timing === item ? " active" : ""}`}
                      aria-pressed={timing === item}
                      onClick={() => setTiming(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="wizard-group">
                <span id="wizard-medical-label" className="wizard-group-label">
                  מצב תיעוד רפואי:
                </span>
                <div
                  className="wizard-choice-row"
                  role="group"
                  aria-labelledby="wizard-medical-label"
                >
                  {WIZARD_MEDICAL_OPTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`wizard-chip${medical === item ? " active" : ""}`}
                      aria-pressed={medical === item}
                      onClick={() => setMedical(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="wizard-nav-row">
                <button
                  type="button"
                  className="btn btn-secondary-outline wizard-back-btn"
                  onClick={() => goToStep(1)}
                >
                  <ArrowRight size={15} aria-hidden="true" />
                  <span>חזרה</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary wizard-next-btn"
                  onClick={() => goToStep(3)}
                >
                  <span>לשלב האחרון</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.form
              key="step-3"
              custom={direction}
              variants={WIZARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={STEP_TRANSITION}
              className="wizard-panel"
              onSubmit={handleQuickWhatsApp}
              noValidate
            >
              <div className="wizard-summary-strip">
                <strong>{caseType}</strong>
                <span>{timing}</span>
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
                <span>שלח סיכום בוואטסאפ</span>
              </button>

              <div className="wizard-step3-footer">
                <button
                  type="button"
                  className="wizard-text-btn"
                  onClick={() => goToStep(2)}
                >
                  <ArrowRight size={14} aria-hidden="true" />
                  <span>חזרה</span>
                </button>
                <button
                  type="button"
                  className="wizard-text-btn wizard-email-link"
                  onClick={handleSendToEmailForm}
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>העבר לטופס המייל</span>
                </button>
              </div>

              <div aria-live="polite" aria-atomic="true">
                {lastWaUrl && (
                  <p className="triage-helper">
                    חלון הוואטסאפ לא נפתח?{" "}
                    <a
                      href={lastWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      לחצו כאן לשליחה ישירה
                    </a>
                  </p>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
