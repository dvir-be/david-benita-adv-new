import React from "react";
import { MapPin } from "lucide-react";
import { trackLeadEvent } from "../lib/analytics";
import { buildRoutePath } from "../config/routes";
import { useLocale } from "../context/LocaleContext";
import { FirmLogo } from "./FirmLogo";

export function Footer({
  activeGuideId,
  onNavigateSection,
  a11yOpen,
  onOpenAccessibility,
}) {
  const { lang, firm, navLinks, ui } = useLocale();
  const year = new Date().getFullYear();
  const homePath = buildRoutePath(lang, null);

  const handleLinkClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (activeGuideId && href.startsWith("#")) {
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
              <span className="footer-brand-name">{firm.fullName}</span>
              <span className="footer-brand-meta">{ui.footerMeta}</span>
              <a
                className="footer-map-link"
                href={firm.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackLeadEvent("map_click", { source: "footer", service: "google_maps", lang })}
              >
                <MapPin size={16} aria-hidden="true" />
                {ui.officeMap}
              </a>
            </div>
          </div>

          <nav className="footer-nav" aria-label={ui.footerNavAria}>
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={activeGuideId && link.href.startsWith("#") ? `${homePath}${link.href}` : link.href}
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
              {ui.a11yStatementBtn}
            </button>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>{ui.footerDisclaimer}</p>
          <span className="ltr-num" suppressHydrationWarning>
            © {year} {firm.fullName}
          </span>
        </div>
      </div>
    </footer>
  );
}
