import React, { useEffect, useRef, useState } from "react";
import { Mail, Map, Navigation, Phone } from "lucide-react";
import {
  CASE_TYPE_GROUPS,
  CASE_TYPE_OPTIONS,
  FIRM,
  buildWhatsAppUrl,
  isValidEmail,
  isValidIsraeliPhone,
  truncateForUrl,
} from "../data/siteData";
import { WhatsAppIcon } from "./Icons";

const REQUEST_TIMEOUT_MS = 12000;

export function Contact({
  selectedCaseType,
  onSelectCaseType,
  prefill,
  onPrefillConsumed,
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    caseType: selectedCaseType || CASE_TYPE_OPTIONS[0],
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [invalidField, setInvalidField] = useState("");
  const abortControllerRef = useRef(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    if (selectedCaseType) {
      setForm((prev) => ({ ...prev, caseType: selectedCaseType }));
      setStatus((prev) => (prev?.waFallbackUrl ? null : prev));
    }
  }, [selectedCaseType]);

  useEffect(() => {
    if (!prefill) return;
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
      onSelectCaseType(value);
    }
    if (status) {
      setStatus(null);
      setInvalidField("");
    }
  };

  const buildPayloadText = () => {
    const lines = [
      "שלום עו״ד דוד בניטה,",
      `שם מלא: ${form.name.trim()}`,
      `טלפון: ${form.phone.trim()}`,
    ];
    if (form.email.trim()) {
      lines.push(`אימייל: ${form.email.trim()}`);
    }
    lines.push(`תחום הפנייה: ${form.caseType}`);
    if (form.notes.trim()) {
      lines.push(`פרטי המקרה:\n${form.notes.trim()}`);
    }
    return lines.join("\n");
  };

  const validateFields = () => {
    if (!form.name.trim()) {
      setInvalidField("name");
      setStatus({
        type: "error",
        text: "אנא מלאו שם מלא כדי שנוכל לחזור אליכם.",
      });
      return false;
    }

    if (!form.phone.trim() || !isValidIsraeliPhone(form.phone)) {
      setInvalidField("phone");
      setStatus({
        type: "error",
        text: "אנא הזינו מספר טלפון ישראלי תקין (לדוגמה: 050-624-7777).",
      });
      return false;
    }

    if (form.email.trim() && !isValidEmail(form.email)) {
      setInvalidField("email");
      setStatus({
        type: "error",
        text: "כתובת האימייל שהוזנה אינה תקינה. אנא בדקו או השאירו שדה זה ריק.",
      });
      return false;
    }

    setInvalidField("");
    return true;
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      truncateForUrl(
        `פנייה לייעוץ משפטי: ${form.caseType} (${form.name.trim()})`,
        220
      )
    );
    const bodyText = truncateForUrl(
      buildPayloadText().replace(/\r\n|\r|\n/g, "\r\n"),
      1500
    );
    const body = encodeURIComponent(bodyText);
    return `${FIRM.emailHref}?subject=${subject}&body=${body}`;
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
      const response = await fetch(FIRM.formSubmitEndpoint, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `פנייה חדשה מהאתר: ${form.caseType}`,
          _captcha: "false",
          _template: "table",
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
        setStatus({
          type: "success",
          text: "הפנייה נשלחה בהצלחה אל משרד עו״ד דוד בניטה. נחזור אליכם בהקדם האפשרי.",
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
        text: "לא הצלחנו לשלוח את המייל ישירות כרגע. ניתן לשלוח את הפרטים בלחיצה דרך אפליקציית המייל או בוואטסאפ.",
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
    const waUrl = buildWhatsAppUrl(buildPayloadText());
    setStatus({
      type: "success",
      text: "פרטי הפנייה מוכנים לשליחה בוואטסאפ.",
      waFallbackUrl: waUrl,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const directWaUrl = buildWhatsAppUrl();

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
            צרו קשר והגעה למשרד
          </h2>
          <p className="contact-form-sub">
            אנו עומדים לרשותכם ונשמח להעניק לכם שירות משפטי מקצועי ואישי.
            השאירו את פרטיכם במייל או בוואטסאפ ונחזור אליכם בהקדם.
          </p>

          <form
            className="contact-form"
            onSubmit={handleEmailSubmit}
            noValidate
          >
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="f-name" className="form-label">
                  שם מלא *
                </label>
                <input
                  id="f-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  placeholder="ישראל ישראלי"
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
                  טלפון *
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
                  אימייל (אופציונלי)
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
                  תחום הפנייה
                </label>
                <select
                  id="f-area"
                  name="caseType"
                  value={form.caseType}
                  onChange={handleChange}
                  className="field-select"
                >
                  {CASE_TYPE_GROUPS.map((group) => (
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
                תיאור קצר של המקרה
              </label>
              <textarea
                id="f-notes"
                name="notes"
                rows={4}
                maxLength={1500}
                placeholder="תארו בקצרה את נושא הפנייה..."
                value={form.notes}
                onChange={handleChange}
                className="field-textarea"
              />
            </div>

            <div className="contact-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                <Mail size={18} aria-hidden="true" />
                <span>{submitting ? "שולח פנייה..." : "שלח הודעה במייל"}</span>
              </button>

              <button
                type="button"
                className="btn btn-whatsapp"
                disabled={submitting}
                onClick={handleWhatsAppSubmit}
              >
                <WhatsAppIcon size={18} />
                <span>שלח בוואטסאפ</span>
              </button>
            </div>

            <div role="alert" aria-atomic="true">
              {status?.type === "error" && (
                <div id="contact-form-error" className="form-status error">
                  <p>{status.text}</p>
                  {status.showFallback && (
                    <p className="form-status-fallback">
                      <a href={buildMailtoHref()}>
                        פתיחת פנייה באפליקציית המייל ({FIRM.email})
                      </a>{" "}
                      |{" "}
                      <a
                        href={buildWhatsAppUrl(buildPayloadText())}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        שליחה מיידית בוואטסאפ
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
                      חלון הוואטסאפ לא נפתח אוטומטית?{" "}
                      <a
                        href={status.waFallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        לחצו כאן לפתיחה ישירה בוואטסאפ
                      </a>
                    </p>
                  )}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* Left Column (RTL End): Jerusalem Office Card + Real Interactive Map */}
        <aside className="office-card" aria-label="פרטי המשרד ומפת הגעה">
          <h3 className="office-title">{FIRM.address}</h3>

          <div className="office-links">
            <a
              href={FIRM.phoneHref}
              className="office-link office-link-primary"
            >
              <Phone size={19} aria-hidden="true" />
              <span className="ltr-num">{FIRM.phoneDisplay}</span>
            </a>

            <a
              href={directWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="office-link office-link-wa"
            >
              <WhatsAppIcon size={19} />
              <span>פנייה מהירה בוואטסאפ</span>
            </a>

            <a
              href={FIRM.emailHref}
              className="office-link office-link-email"
            >
              <Mail size={19} aria-hidden="true" />
              <span className="ltr-num">{FIRM.email}</span>
            </a>
          </div>

          <div className="map-wrap">
            <iframe
              title={`מפת הגעה אל ${FIRM.fullName}, ${FIRM.address}`}
              src={FIRM.mapEmbedUrl}
              className="map-iframe"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="map-nav-grid">
            <a
              href={FIRM.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary-outline"
            >
              <Map size={17} aria-hidden="true" />
              <span>Google Maps</span>
            </a>

            <a
              href={FIRM.wazeUrl}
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
