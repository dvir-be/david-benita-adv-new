import { ExternalLink, MessageSquare } from "lucide-react";
import { useLocale } from "../context/LocaleContext";

export function Testimonials() {
  const { firm, ui } = useLocale();
  return (
    <section id="testimonials" className="testimonials-section" aria-labelledby="testimonials-heading">
      <div className="container review-panel">
        <div>
          <h2 id="testimonials-heading" className="section-heading">{ui.testimonialsHeading}</h2>
          <p className="section-sub-lead">{ui.reviewPrivacy}</p>
        </div>
        <div className="review-links">
          <a className="btn btn-primary" href={firm.googleMapsUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink size={17} aria-hidden="true" /> {ui.readReviews}
          </a>
          <a className="btn btn-secondary-outline" href={firm.googleReviewUrl} target="_blank" rel="noopener noreferrer">
            <MessageSquare size={17} aria-hidden="true" /> {ui.writeReview}
          </a>
        </div>
      </div>
    </section>
  );
}
