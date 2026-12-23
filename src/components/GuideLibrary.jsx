import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { buildRoutePath } from "../config/routes";
import { useLocale } from "../context/LocaleContext";
import { trackLeadEvent } from "../lib/analytics";

export function GuideLibrary({ compact = false, onOpenArticle }) {
  const { lang, ui, articles, practiceAreas } = useLocale();
  const topics = practiceAreas.filter((area) => Object.values(articles).some((a) => a.parentGuideId === area.id));
  const library = buildRoutePath(lang, "guides");
  const Heading = compact ? "h2" : "h1";
  const Topic = compact ? "h3" : "h2";

  function openArticle(event, id) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trackLeadEvent("guide_open", { source: compact ? "homepage" : "library", article_id: id, lang });
    onOpenArticle(id);
  }

  return (
    <section className={compact ? "library library-preview" : "library"} aria-labelledby="library-heading">
      <div className="container">
        {compact ? null : (
          <a href={buildRoutePath(lang)} className="guide-back-btn">
            <ArrowRight size={16} aria-hidden="true" /> {ui.guideBackHome}
          </a>
        )}
        <div className="section-top-row">
          <div>
            <Heading id="library-heading" className="section-heading">{ui.guidesStripHeading}</Heading>
            <p className="section-sub-lead">{ui.guideIntro}</p>
          </div>
          {compact && (
            <a className="library-link" href={library}>
              <BookOpen size={19} aria-hidden="true" /> {ui.allGuides}
            </a>
          )}
        </div>
        <div className="library-topics">
          {topics.map((area) => (
            <section key={area.id} className="library-topic">
              <Topic>
                <a href={buildRoutePath(lang, area.id)} className="library-link">
                  {area.pillLabel} <ArrowLeft size={18} aria-hidden="true" />
                </a>
              </Topic>
              <ul>
                {Object.values(articles).filter((a) => a.parentGuideId === area.id).map((a) => (
                  <li key={a.id}>
                    <a href={buildRoutePath(lang, null, a.id)} onClick={(event) => openArticle(event, a.id)}>
                      <strong>{a.title}</strong>
                      {!compact && <span>{a.subtitle}</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
