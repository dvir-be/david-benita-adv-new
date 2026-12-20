import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Mail } from "lucide-react";
import {
  DEPARTMENT_AREAS,
  TORT_INSURANCE_AREAS,
  buildWhatsAppUrl,
  isValidIsraeliPhone,
} from "../data/siteData";
import { WIZARD_CONFIG_BY_AREA } from "../data/practiceGuides";
import { STEP_TRANSITION } from "../lib/motion";
import { PracticeIcon, WhatsAppIcon } from "./Icons";

const WIZARD_VARIANTS = {
  enter: (dir) => ({ opacity: 0, x: dir * -14 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir * 14 }),
};

const DEFAULT_AREA = DEPARTMENT_AREAS[0].title;

function getAreaConfig(areaTitle) {
  return WIZARD_CONFIG_BY_AREA[areaTitle] || WIZARD_CONFIG_BY_AREA[DEFAULT_AREA];
}

export function CaseWizard({
  selectedCaseType,
  onSelectCaseType,
  onProceedToEmail,
}) {
  const initialArea = WIZARD_CONFIG_BY_AREA[selectedCaseType]
    ? selectedCaseType
    : DEFAULT_AREA;
  const initialConfig = getAreaConfig(initialArea);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [caseType, setCaseType] = useState(initialArea);
  const [topic, setTopic] = useState(initialConfig.topics[0]);
  const [stage, setStage] = useState(initialConfig.stages[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState("");
  const [lastWaUrl, setLastWaUrl] = useState("");

  useEffect(() => {
    if (selectedCaseType && WIZARD_CONFIG_BY_AREA[selectedCaseType]) {
      setCaseType(selectedCaseType);
      const nextCfg = getAreaConfig(selectedCaseType);
      setTopic(nextCfg.topics[0]);
      setStage(nextCfg.stages[0]);
      setLastWaUrl("");
    }
  }, [selectedCaseType]);

  const areaConfig = getAreaConfig(caseType);

  const goToStep = (nextStep) => {
    setDirection(nextStep > step ? 1 : -1);
    setError("");
    setInvalidField("");
    setLastWaUrl("");
    setStep(nextStep);
  };

  const handlePickArea = (areaTitle) => {
    setCaseType(areaTitle);
    const nextCfg = getAreaConfig(areaTitle);
    setTopic(nextCfg.topics[0]);
    setStage(nextCfg.stages[0]);
    onSelectCaseType(areaTitle);
    setLastWaUrl("");
    goToStep(2);
  };

  const buildStructuredSummary = () => {
    return [
      `תחום הפנייה: ${caseType}`,
      `${areaConfig.topicLabel.replace(/[?:]$/, "")}: ${topic}`,
      `${areaConfig.stageLabel.replace(/[?:]$/, "")}: ${stage}`,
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
      "אשמח לתיאום פגישת ייעוץ ולקבלת פרטים נוספים.",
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
    <section className="triage-card" aria-labelledby="triage-heading">
      <div className="triage-top">
        <div className="triage-head-row">
          <h2 id="triage-heading" className="triage-title">
            תיאום פגישת ייעוץ ובדיקת התאמה
          </h2>
          <span className="wizard-step-counter ltr-num">{step} / 3</span>
        </div>

        <div
          className="wizard-progress-track"
          role="progressbar"
          aria-label="התקדמות בתיאום פגישת הייעוץ"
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
                שלב 1: בחרו את המחלקה המרכזית לפנייתכם
              </p>

              {/* Primary Tier: 3 Core Departments */}
              <div
                className="wizard-dept-list"
                role="group"
                aria-label="מחלקות הליבה של המשרד"
              >
                {DEPARTMENT_AREAS.map((area) => {
                  const active = caseType === area.title;
                  return (
                    <button
                      key={area.id}
                      type="button"
                      className={`wizard-dept-btn${active ? " active" : ""}`}
                      aria-pressed={active}
                      onClick={() => handlePickArea(area.title)}
                    >
                      <span className="wizard-dept-icon">
                        <PracticeIcon name={area.icon} size={17} />
                      </span>
                      <span className="wizard-dept-copy">
                        <span className="wizard-dept-title">{area.title}</span>
                        <span className="wizard-dept-sub">{area.summary}</span>
                      </span>
                      {active && (
                        <Check
                          size={15}
                          className="wizard-dept-check"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Secondary Tier: Additional Tort & Insurance Areas */}
              <div className="wizard-secondary-block">
                <span
                  id="wizard-secondary-label"
                  className="wizard-secondary-label"
                >
                  תחומים נוספים (נזיקין וביטוח):
                </span>
                <div
                  className="wizard-secondary-chips"
                  role="group"
                  aria-labelledby="wizard-secondary-label"
                >
                  {TORT_INSURANCE_AREAS.map((area) => {
                    const active = caseType === area.title;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        className={`wizard-mini-chip${active ? " active" : ""}`}
                        aria-pressed={active}
                        onClick={() => handlePickArea(area.title)}
                      >
                        {area.pillLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary triage-btn"
                onClick={() => {
                  onSelectCaseType(caseType);
                  goToStep(2);
                }}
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
                שלב 2: פרטים קצרים ({caseType})
              </p>

              <div className="wizard-group">
                <span id="wizard-topic-label" className="wizard-group-label">
                  {areaConfig.topicLabel}
                </span>
                <div
                  className="wizard-choice-row"
                  role="group"
                  aria-labelledby="wizard-topic-label"
                >
                  {areaConfig.topics.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`wizard-chip${topic === item ? " active" : ""}`}
                      aria-pressed={topic === item}
                      onClick={() => {
                        setTopic(item);
                        setLastWaUrl("");
                      }}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="wizard-group">
                <span id="wizard-stage-label" className="wizard-group-label">
                  {areaConfig.stageLabel}
                </span>
                <div
                  className="wizard-choice-row"
                  role="group"
                  aria-labelledby="wizard-stage-label"
                >
                  {areaConfig.stages.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={`wizard-chip${stage === item ? " active" : ""}`}
                      aria-pressed={stage === item}
                      onClick={() => {
                        setStage(item);
                        setLastWaUrl("");
                      }}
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
                <span>{topic}</span>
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
    </section>
  );
}
