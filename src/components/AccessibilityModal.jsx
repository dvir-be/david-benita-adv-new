import React, { useEffect, useRef, useState } from "react";
import { Accessibility, Contrast, Phone, Type, X } from "lucide-react";
import { buildWhatsAppUrl } from "../data/siteData";
import { useLocale } from "../context/LocaleContext";
import { trackLeadEvent } from "../lib/analytics";
import { WhatsAppIcon } from "./Icons";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function AccessibilityTools({ open, onOpen, message }) {
  const { lang, firm, ui } = useLocale();
  const waUrl = buildWhatsAppUrl(message, firm.whatsappDefaultText);

  return (
    <>
      <button
        type="button"
        className="a11y-fab"
        onClick={onOpen}
        aria-label={ui.a11yFabAria}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={ui.a11yTitleShort}
      >
        <Accessibility size={22} aria-hidden="true" />
      </button>

      {/* Mobile sticky quick-contact bar */}
      <div
        className="mobile-sticky-bar"
        role="region"
        aria-label={ui.stickyBarAria}
      >
        <a
          href={firm.phoneHref}
          className="sticky-call"
          onClick={() =>
            trackLeadEvent("phone_click", { source: "mobile_sticky", lang })
          }
        >
          <Phone size={18} aria-hidden="true" />
          <span>{ui.callNowShort}</span>
        </a>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sticky-wa"
          onClick={() =>
            trackLeadEvent("whatsapp_click", { source: "mobile_sticky", lang })
          }
        >
          <WhatsAppIcon size={18} />
          <span>{ui.whatsappShort}</span>
        </a>
      </div>
    </>
  );
}

export function AccessibilityModal({ open, onClose }) {
  const { firm, ui } = useLocale();
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  useEffect(() => {
    document.documentElement.classList.toggle("a11y-large-text", largeText);
  }, [largeText]);

  useEffect(() => {
    document.documentElement.classList.toggle(
      "a11y-high-contrast",
      highContrast
    );
  }, [highContrast]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }

      if (e.key === "Tab" && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (!panelRef.current.contains(active) || active === panelRef.current) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={panelRef}
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11y-modal-title"
        tabIndex={-1}
      >
        <div className="modal-header">
          <h2 id="a11y-modal-title" className="modal-title">
            {ui.a11yModalTitle}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close"
            onClick={() => onCloseRef.current()}
            aria-label={ui.a11yCloseAria}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="a11y-controls">
          <button
            type="button"
            className="a11y-toggle"
            aria-pressed={largeText}
            onClick={() => setLargeText((v) => !v)}
          >
            <Type size={18} aria-hidden="true" />
            <span>{largeText ? ui.a11yNormalText : ui.a11yLargeText}</span>
          </button>

          <button
            type="button"
            className="a11y-toggle"
            aria-pressed={highContrast}
            onClick={() => setHighContrast((v) => !v)}
          >
            <Contrast size={18} aria-hidden="true" />
            <span>
              {highContrast ? ui.a11yNormalContrast : ui.a11yHighContrast}
            </span>
          </button>
        </div>

        <div className="a11y-statement">
          <p>
            <strong>{firm.fullName}</strong> {ui.a11yP1Suffix}
          </p>
          <p>{ui.a11yP2}</p>
          <p>
            {ui.a11yP3BeforeAddr}
            {firm.address}
            {ui.a11yP3BeforePhone}{" "}
            <a href={firm.phoneHref} className="ltr-num a11y-inline-link">
              {firm.phoneDisplay}
            </a>{" "}
            {ui.a11yP3BeforeEmail}{" "}
            <a href={firm.emailHref} className="ltr-num a11y-inline-link">
              {firm.email}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
