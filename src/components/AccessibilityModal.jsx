import React, { useEffect, useRef, useState } from "react";
import { Accessibility, Contrast, Phone, Type, X } from "lucide-react";
import { FIRM, buildWhatsAppUrl } from "../data/siteData";
import { WhatsAppIcon } from "./Icons";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function AccessibilityTools({ open, onOpen }) {
  const waUrl = buildWhatsAppUrl();

  return (
    <>
      <button
        type="button"
        className="a11y-fab"
        onClick={onOpen}
        aria-label="תפריט והצהרת נגישות"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="נגישות"
      >
        <Accessibility size={22} aria-hidden="true" />
      </button>

      {/* Mobile sticky quick-contact bar */}
      <div
        className="mobile-sticky-bar"
        role="region"
        aria-label="יצירת קשר מהירה"
      >
        <a href={FIRM.phoneHref} className="sticky-call">
          <Phone size={18} aria-hidden="true" />
          <span>חייגו עכשיו</span>
        </a>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="sticky-wa"
        >
          <WhatsAppIcon size={18} />
          <span>וואטסאפ מהיר</span>
        </a>
      </div>
    </>
  );
}

export function AccessibilityModal({ open, onClose }) {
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
            נגישות והצהרת נגישות
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close"
            onClick={() => onCloseRef.current()}
            aria-label="סגירת חלון נגישות"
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
            <span>{largeText ? "טקסט רגיל" : "הגדלת טקסט"}</span>
          </button>

          <button
            type="button"
            className="a11y-toggle"
            aria-pressed={highContrast}
            onClick={() => setHighContrast((v) => !v)}
          >
            <Contrast size={18} aria-hidden="true" />
            <span>{highContrast ? "ניגודיות רגילה" : "ניגודיות גבוהה"}</span>
          </button>
        </div>

        <div className="a11y-statement">
          <p>
            <strong>{FIRM.fullName}</strong> רואה חשיבות עליונה בהנגשת האתר
            והשירותים המשפטיים לאנשים עם מוגבלות, על מנת לאפשר גלישה נוחה,
            שוויונית ומכבדת לכלל הציבור.
          </p>
          <p>
            האתר נבנה בהתאמה לעברית מימין לשמאל, תומך בניווט מקלדת מלא, כותרות
            סמנטיות, טקסט חלופי לתמונות, ניגודיות צבעים גבוהה והגדלת גופנים.
          </p>
          <p>
            נתקלתם בקושי נגישות באתר או זקוקים להתאמה בהגעה למשרד (
            {FIRM.address})? נשמח לסייע באופן מיידי בטלפון{" "}
            <a href={FIRM.phoneHref} className="ltr-num a11y-inline-link">
              {FIRM.phoneDisplay}
            </a>{" "}
            או במייל{" "}
            <a href={FIRM.emailHref} className="ltr-num a11y-inline-link">
              {FIRM.email}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
