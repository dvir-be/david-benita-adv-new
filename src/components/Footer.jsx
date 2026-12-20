import React from "react";
import { FIRM, NAV_LINKS } from "../data/siteData";
import { FirmLogo } from "./FirmLogo";

export function Footer({
  activeGuideId,
  onNavigateSection,
  a11yOpen,
  onOpenAccessibility,
}) {
  const year = new Date().getFullYear();

  const handleLinkClick = (e, href) => {
    if (activeGuideId) {
      e.preventDefault();
      onNavigateSection(href.replace(/^#/, ""));
    }
  };

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-top">
          <div className="footer-brand-row">
            <FirmLogo className="footer-logo-svg" />
            <div className="footer-brand">
              <span className="footer-brand-name">{FIRM.fullName}</span>
              <span className="footer-brand-meta">
                {FIRM.address} • רישום קבלנים • משרד הפנים • ייפוי כוח מתמשך •
                נזיקין וביטוח
              </span>
            </div>
          </div>

          <nav className="footer-nav" aria-label="קישורי תחתית העמוד">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="footer-a11y-btn"
              aria-haspopup="dialog"
              aria-expanded={a11yOpen}
              onClick={onOpenAccessibility}
            >
              הצהרת נגישות
            </button>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            המידע באתר נועד למתן מידע כללי בלבד ואינו מהווה ייעוץ משפטי או
            תחליף לייעוץ משפטי אישי.
          </p>
          <span className="ltr-num">
            © {year} {FIRM.fullName}
          </span>
        </div>
      </div>
    </footer>
  );
}
