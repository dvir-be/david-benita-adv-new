import React, { useEffect, useRef, useState } from "react";
import { Mail, Map, Navigation, Phone } from "lucide-react";
import {
  buildWhatsAppUrl,
  isValidEmail,
  isValidIsraeliPhone,
  truncateForUrl,
} from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { trackLeadEvent } from "../lib/analytics";
import { WhatsAppIcon } from "./Icons";

const REQUEST_TIMEOUT_MS = 12000;

export function Contact({
  selectedCaseType,
  onSelectCaseType,
  prefill,
  onPrefillConsumed,
}) {
  const { lang, firm, caseTypeGroups, caseTypeOptions, ui } = useLocale();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    caseType: selectedCaseType || caseTypeOptions[0],
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [invalidField, setInvalidField] = useState("");
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);
  const sourcePath = useRef(null);

  useEffect(() => {
    const validChoice = caseTypeOptions.includes(selectedCaseType)
      ? selectedCaseType
      : caseTypeOptions[0];
    setForm((prev) => ({ ...prev, caseType: validChoice }));
    setStatus((prev) => (prev?.waFallbackUrl ? null : prev));
  }, [selectedCaseType, lang, caseTypeOptions]);

  useEffect(() => {
    if (!prefill) return;
    sourcePath.current = prefill.sourcePath;
    setForm((prev) => ({
      ...prev,
      caseType: prefill.caseType || prev.caseType,
      name: prefill.name || prev.name,
      phone: prefill.phone || prev.phone,
      notes: prefill.notes || prev.notes,
    }));
    setStatus(null);
    setInvalidField("");
    onPrefillConsumed?.();
  }, [prefill, onPrefillConsumed]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (name === "caseType") {
      sourcePath.current = null;
      onSelectCaseType(value);
    }
    if (status) {
      setStatus(null);
      setInvalidField("");
    }
  };

  const buildPayloadText = () => {
    const lines = [
      ui.waGreeting,
      `${ui.waNameLabel}: ${form.name.trim()}`,
      `${ui.waPhoneLabel}: ${form.phone.trim()}`,
    ];
    if (form.email.trim()) {
      lines.push(`${ui.waEmailLabel}: ${form.email.trim()}`);
    }
    lines.push(`${ui.waAreaLabel}: ${form.caseType}`);
    if (form.notes.trim()) {
      lines.push(`${ui.fieldNotes}:\n${form.notes.trim()}`);
    }
    return lines.join("\n");
  };

  const validateFields = () => {
    if (!form.name.trim()) {
      setInvalidField("name");
      setStatus({
        type: "error",
        text: ui.nameError,
      });
      return false;
    }

    if (!form.phone.trim() || !isValidIsraeliPhone(form.phone)) {
      setInvalidField("phone");
      setStatus({
        type: "error",
        text: ui.phoneExampleError,
      });
      return false;
    }

    if (form.email.trim() && !isValidEmail(form.email)) {
      setInvalidField("email");
      setStatus({
        type: "error",
        text: ui.emailInvalidError,
      });
      return false;
    }

    setInvalidField("");
    return true;
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      truncateForUrl(
        `${ui.waAreaLabel}: ${form.caseType} (${form.name.trim()})`,
        220
      )
    );
    const bodyText = truncateForUrl(
      buildPayloadText().replace(/\r\n|\r|\n/g, "\r\n"),
      1500
    );
    const body = encodeURIComponent(bodyText);
    return `${firm.emailHref}?subject=${subject}&body=${body}`;
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!validateFields()) return;

    setSubmitting(true);
    setStatus(null);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const timeoutId = window.setTimeout(
      () => controller.abort(),
      REQUEST_TIMEOUT_MS
    );

    try {
      const response = await fetch(firm.formSubmitEndpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `פנייה חדשה מהאתר (${lang.toUpperCase()}): ${form.caseType}`,
          _captcha: "false",
          _template: "table",
          "שפת הפנייה": lang === "ar" ? "ערבית (AR)" : "עברית (HE)",
          "שם מלא": form.name.trim(),
          טלפון: form.phone.trim(),
          אימייל: form.email.trim() || "לא צוין",
          "תחום הפנייה": form.caseType,
          "תיאור המקרה": form.notes.trim() || "לא צוין",
        }),
      });

      const data = await response.json();
      const succeeded =
        response.ok && (data.success === true || data.success === "true");

      if (!isMountedRef.current) return;

      if (succeeded) {
        trackLeadEvent("generate_lead", {
          source: "contact_form",
          source_page: sourcePath.current || window.location.pathname,
          lang,
        });
        sourcePath.current = null;
        setStatus({
          type: "success",
          text: ui.emailSuccess,
        });
        setForm((prev) => ({
          name: "",
          phone: "",
          email: "",
          caseType: prev.caseType,
          notes: "",
        }));
      } else {
        throw new Error("FormSubmit rejected request");
      }
    } catch {
      if (!isMountedRef.current) return;
      setStatus({
        type: "error",
        text: ui.emailFail,
        showFallback: true,
      });
    } finally {
      window.clearTimeout(timeoutId);
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const handleWhatsAppSubmit = () => {
    if (submitting) return;
    if (!validateFields()) return;
    const waUrl = buildWhatsAppUrl(buildPayloadText(), firm.whatsappDefaultText);
    trackLeadEvent("whatsapp_click", {
      source: "contact_form",
      source_page: sourcePath.current || window.location.pathname,
      caseType: form.caseType,
      lang,
    });
    setStatus({
      type: "success",
      text: ui.waReadySuccess,
      waFallbackUrl: waUrl,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const directWaUrl = buildWhatsAppUrl(null, firm.whatsappDefaultText);

  return (
    <section
      id="contact"
      className="contact-section"
      aria-labelledby="contact-heading"
    >
      <div className="container contact-grid">
        {/* Right Column (RTL Start): Full Dual-Send Form */}
        <div className="contact-form-card">
          <h2 id="contact-heading" className="section-heading">
            {ui.contactHeading}
          </h2>
          <p className="contact-form-sub">{ui.contactSub}</p>

          <form
            className="contact-form"
            onSubmit={handleEmailSubmit}
            noValidate
          >
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="f-name" className="form-label">
                  {ui.fieldFullName}
                </label>
                <input
                  id="f-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  placeholder={ui.fieldFullNamePlaceholder}
                  value={form.name}
                  aria-invalid={invalidField === "name" ? "true" : undefined}
                  aria-describedby={
                    invalidField === "name" && status
                      ? "contact-form-error"
                      : undefined
                  }
                  onChange={handleChange}
                  className="field-input"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="f-phone" className="form-label">
                  {ui.fieldPhone}
                </label>
                <input
                  id="f-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={30}
                  placeholder="050-000-0000"
                  value={form.phone}
                  aria-invalid={invalidField === "phone" ? "true" : undefined}
                  aria-describedby={
                    invalidField === "phone" && status
                      ? "contact-form-error"
                      : undefined
                  }
                  onChange={handleChange}
                  className="field-input field-input-ltr"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="f-email" className="form-label">
                  {ui.fieldEmail}
                </label>
                <input
                  id="f-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  placeholder="name@email.co.il"
                  value={form.email}
                  aria-invalid={invalidField === "email" ? "true" : undefined}
                  aria-describedby={
                    invalidField === "email" && status
                      ? "contact-form-error"
                      : undefined
                  }
                  onChange={handleChange}
                  className="field-input field-input-ltr"
                />
              </div>

              <div className="form-group">
                <label htmlFor="f-area" className="form-label">
                  {ui.fieldArea}
                </label>
                <select
                  id="f-area"
                  name="caseType"
                  value={form.caseType}
                  onChange={handleChange}
                  className="field-select"
                >
                  {caseTypeGroups.map((group) => (
                    <optgroup key={group.label} label={group.label}>
                      {group.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="f-notes" className="form-label">
                {ui.fieldNotes}
              </label>
              <textarea
                id="f-notes"
                aria-describedby="contact-privacy"
                name="notes"
                rows={4}
                maxLength={1500}
                placeholder={ui.fieldNotesPlaceholder}
                value={form.notes}
                onChange={handleChange}
                className="field-textarea"
              />
            </div>

            <p id="contact-privacy" className="contact-privacy">{ui.contactPrivacy}</p>
            <div className="contact-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Mail size={18} aria-hidden="true" />
                <span>{submitting ? ui.sendingBtn : ui.sendEmailBtn}</span>
              </button>

              <button
                type="button"
                className="btn btn-whatsapp"
                disabled={submitting}
                onClick={handleWhatsAppSubmit}
              >
                <WhatsAppIcon size={18} />
                <span>{ui.sendWaBtn}</span>
              </button>
            </div>

            <div role="alert" aria-atomic="true">
              {status?.type === "error" && (
                <div id="contact-form-error" className="form-status error">
                  <p>{status.text}</p>
                  {status.showFallback && (
                    <p className="form-status-fallback">
                      <a href={buildMailtoHref()}>
                        {ui.openMailApp} ({firm.email})
                      </a>{" "}
                      |{" "}
                      <a
                        href={buildWhatsAppUrl(
                          buildPayloadText(),
                          firm.whatsappDefaultText
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {ui.sendNowWa}
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>

            <div role="status" aria-atomic="true">
              {status?.type === "success" && (
                <div className="form-status success">
                  <p>{status.text}</p>
                  {status.waFallbackUrl && (
                    <p className="form-status-fallback">
                      {ui.waAutoFail}{" "}
                      <a
                        href={status.waFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {ui.waOpenDirect}
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Left Column (RTL End): Jerusalem Office Card + Real Interactive Map */}
        <aside className="office-card" aria-label={ui.officeCardAria}>
          <div>
            <h3 className="office-title">{firm.address} <bdi>{firm.postalCode}</bdi></h3>
            <p className="office-hours">
              <strong>{ui.officeHours}</strong>{" "}
              {firm.officeDays}{lang === "ar" ? "،" : ","} <bdi dir="ltr">{firm.opens} - {firm.closes}</bdi>
            </p>
          </div>

          <div className="office-links">
            <a
              href={firm.phoneHref}
              className="office-link office-link-primary"
              onClick={() =>
                trackLeadEvent("phone_click", { source: "office_card", lang })
              }
            >
              <Phone size={19} aria-hidden="true" />
              <span className="ltr-num">{firm.phoneDisplay}</span>
            </a>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="office-link office-link-wa"
              onClick={() =>
                trackLeadEvent("whatsapp_click", {
                  source: "office_card",
                  lang,
                })
              }
            >
              <WhatsAppIcon size={19} />
              <span>{ui.whatsappHero}</span>
            </a>

            <a
              href={firm.emailHref}
              className="office-link office-link-email"
            >
              <Mail size={19} aria-hidden="true" />
              <span className="ltr-num">{firm.email}</span>
            </a>
          </div>

          <div className="map-wrap">
            <iframe
              title={`${ui.mapTitlePrefix} ${firm.fullName}, ${firm.address}`}
              src={firm.mapEmbedUrl}
              className="map-iframe"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <div className="map-nav-grid">
            <a
              href={firm.googleMapsUrl}
              onClick={() => trackLeadEvent("map_click", { source: "contact", service: "google_maps", lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary-outline"
            >
              <Map size={17} aria-hidden="true" />
              <span>Google Maps</span>
            </a>

            <a
              href={firm.wazeUrl}
              onClick={() => trackLeadEvent("map_click", { source: "contact", service: "waze", lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary-outline"
            >
              <Navigation size={17} aria-hidden="true" />
              <span>Waze</span>
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
