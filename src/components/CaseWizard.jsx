import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Mail } from "lucide-react";
import { buildWhatsAppUrl, isValidIsraeliPhone } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { STEP_TRANSITION } from "../lib/motion";
import { trackLeadEvent } from "../lib/analytics";
import { PracticeIcon, WhatsAppIcon } from "./Icons";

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
  const {
    lang,
    firm,
    departmentAreas,
    tortInsuranceAreas,
    wizardConfigByArea,
    ui,
  } = useLocale();

  const defaultArea = departmentAreas[0].title;
  const getAreaConfig = (areaTitle) =>
    wizardConfigByArea[areaTitle] || wizardConfigByArea[defaultArea];

  const initialArea = wizardConfigByArea[selectedCaseType]
    ? selectedCaseType
    : defaultArea;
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
    const validArea =
      selectedCaseType && wizardConfigByArea[selectedCaseType]
        ? selectedCaseType
        : defaultArea;
    setCaseType(validArea);
    const nextCfg = wizardConfigByArea[validArea] || wizardConfigByArea[defaultArea];
    setTopic(nextCfg.topics[0]);
    setStage(nextCfg.stages[0]);
    setError("");
    setInvalidField("");
    setLastWaUrl("");
  }, [selectedCaseType, lang, defaultArea, wizardConfigByArea]);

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
      `${ui.waAreaLabel}: ${caseType}`,
      `${areaConfig.topicLabel.replace(/[?:؟]$/, "")}: ${topic}`,
      `${areaConfig.stageLabel.replace(/[?:؟]$/, "")}: ${stage}`,
    ].join("\n");
  };

  const validateContactStep = () => {
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setInvalidField("name");
      setError(ui.nameError);
      setLastWaUrl("");
      return false;
    }

    if (!trimmedPhone || !isValidIsraeliPhone(trimmedPhone)) {
      setInvalidField("phone");
      setError(ui.phoneExampleError);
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
      ui.waGreeting,
      `${ui.waNameLabel}: ${name.trim()}`,
      `${ui.waPhoneLabel}: ${phone.trim()}`,
      buildStructuredSummary(),
      ui.waClosing,
    ].join("\n");

    const url = buildWhatsAppUrl(msg, firm.whatsappDefaultText);
    setLastWaUrl(url);
    trackLeadEvent("whatsapp_click", {
      source: "wizard",
      caseType,
      lang,
    });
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
            {ui.wizardTitle}
          </h2>
          <span className="wizard-step-counter ltr-num">{step} / 3</span>
        </div>

        <div
          className="wizard-progress-track"
          role="progressbar"
          aria-label={ui.wizardProgressAria}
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
              key={`step-1-${lang}`}
              custom={direction}
              variants={WIZARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={STEP_TRANSITION}
              className="wizard-panel"
            >
              <p className="triage-subtitle">{ui.wizardStep1Sub}</p>

              {/* Primary Tier: 3 Core Departments */}
              <div
                className="wizard-dept-list"
                role="group"
                aria-label={ui.wizardCoreAria}
              >
                {departmentAreas.map((area) => {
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
                  {ui.wizardSecondaryLabel}
                </span>
                <div
                  className="wizard-secondary-chips"
                  role="group"
                  aria-labelledby="wizard-secondary-label"
                >
                  {tortInsuranceAreas.map((area) => {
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
                <span>{ui.wizardNext}</span>
                <ArrowLeft size={16} aria-hidden="true" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key={`step-2-${lang}`}
              custom={direction}
              variants={WIZARD_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={STEP_TRANSITION}
              className="wizard-panel"
            >
              <p className="triage-subtitle">
                {ui.wizardStep2Prefix} ({caseType})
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
                  <span>{ui.wizardBack}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-primary wizard-next-btn"
                  onClick={() => goToStep(3)}
                >
                  <span>{ui.wizardToLast}</span>
                  <ArrowLeft size={15} aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.form
              key={`step-3-${lang}`}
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
                    {ui.fullName}
                  </label>
                  <input
                    id="hero-name"
                    type="text"
                    name="heroName"
                    autoComplete="name"
                    maxLength={100}
                    placeholder={ui.fullName}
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
                    {ui.phoneNumber}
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
                <span>{ui.sendSummaryWa}</span>
              </button>

              <div className="wizard-step3-footer">
                <button
                  type="button"
                  className="wizard-text-btn"
                  onClick={() => goToStep(2)}
                >
                  <ArrowRight size={14} aria-hidden="true" />
                  <span>{ui.wizardBack}</span>
                </button>
                <button
                  type="button"
                  className="wizard-text-btn wizard-email-link"
                  onClick={handleSendToEmailForm}
                >
                  <Mail size={14} aria-hidden="true" />
                  <span>{ui.transferToEmail}</span>
                </button>
              </div>

              <div aria-live="polite" aria-atomic="true">
                {lastWaUrl && (
                  <p className="triage-helper">
                    {ui.waNotOpen}{" "}
                    <a
                      href={lastWaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {ui.waDirectLink}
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
