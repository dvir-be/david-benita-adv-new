import React from "react";
import { useLocale } from "../context/LocaleContext";

export function Testimonials() {
  const { testimonials, ui } = useLocale();

  return (
    <section
      id="testimonials"
      className="testimonials-section"
      aria-labelledby="testimonials-heading"
    >
      <div className="container">
        <h2
          id="testimonials-heading"
          className="section-heading section-heading-spaced"
        >
          {ui.testimonialsHeading}
        </h2>

        <div className="testimonials-grid">
          {testimonials.map((review) => (
            <blockquote key={review.name} className="testimonial-card">
              <p className="testimonial-text">{review.text}</p>
              <footer className="testimonial-footer">
                <span className="testimonial-avatar" aria-hidden="true">
                  {review.initials}
                </span>
                <cite className="testimonial-name">{review.name}</cite>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
