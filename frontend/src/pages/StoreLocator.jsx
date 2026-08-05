import { Link } from "react-router-dom";
import {
  FaClock,
  FaLocationDot,
  FaPhone,
  FaWhatsapp,
  FaCar,
  FaShoePrints,
} from "react-icons/fa6";

import locationHeroImage from "../assets/location/location-hero.jpg.jpg";
import locationStoreImage from "../assets/location/location-store.jpg.jpg";
import "./StoreLocator.css";

const StoreLocator = () => {
  const scrollToMap = () => {
    document.getElementById("location-map")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="location-page">
      {/* =========================
          HERO
      ========================= */}

      <section
        className="location-hero"
        style={{
          backgroundImage: `url(${locationHeroImage})`,
        }}
      >
        <div className="location-hero-overlay">
          <div className="location-hero-content">
            <p className="location-eyebrow location-eyebrow-light">
              Visit Treasures
            </p>

            <h1>Find Your Perfect Pair In Store</h1>

            <p className="location-hero-description">
              Visit Treasures Shoe World for fresh arrivals, carefully selected
              footwear, personal service, and a shopping experience built
              around confidence and style.
            </p>

            <div className="location-hero-actions">
              <button
                type="button"
                className="location-primary-button"
                onClick={scrollToMap}
              >
                View Location
                <span aria-hidden="true">↓</span>
              </button>

              <a
                href="https://www.google.com/maps/dir/?api=1&destination=0.21920699998617685,32.54459926960041"
                target="_blank"
                rel="noreferrer"
                className="location-outline-button"
              >
                Get Directions
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          INTRODUCTION
      ========================= */}

      <section className="location-intro-section">
        <div className="location-intro-container">
          <div className="location-intro-image-wrap">
            <img
              src={locationStoreImage}
              alt="Treasures Shoe World store in Lweza"
              className="location-intro-image"
            />
            <div className="location-intro-badge">
              <strong>Lweza</strong>
              <span>Kajjansi, Uganda</span>
            </div>
          </div>

          <div className="location-intro-heading">
            <p className="location-eyebrow">Our Store</p>

            <h2>Visit Treasures Shoe World</h2>
          </div>

          <div className="location-intro-copy">
            <p>
              Explore the latest footwear collections in person, receive help
              with sizing, and discover styles selected for quality, comfort,
              and everyday confidence.
            </p>

            <p>
              Our store serves customers from Lweza, Kajjansi, Kampala,
              Entebbe, and the surrounding communities.
            </p>
          </div>
        </div>
      </section>

      {/* =========================
          MAP AND STORE DETAILS
      ========================= */}

      <section id="location-map" className="location-map-section">
        <div className="location-map-container">
          <div className="location-map-frame">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d997.4472800300609!2d32.54459926960041!3d0.21920699998617685!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMMKwMTMnMDkuMiJOIDMywrAzMic0Mi45IkU!5e0!3m2!1sen!2sca!4v1785880063064!5m2!1sen!2sca"
              title="Treasures Shoe World location"
              loading="lazy"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>

          <div className="location-details-panel">
            <p className="location-eyebrow">Find Us</p>

            <h2>Your Next Pair Is Closer Than You Think</h2>

            <p className="location-details-intro">
              Use the interactive map to explore the area or open Google Maps
              for step-by-step directions to Treasures Shoe World.
            </p>

            <div className="location-details-list">
              <div className="location-detail-item">
                <div className="location-detail-icon">
                  <FaLocationDot />
                </div>

                <div>
                  <span>Location</span>
                  <strong>Lweza, Kajjansi, Uganda</strong>
                  <p>Exact building shown on the interactive map.</p>
                </div>
              </div>

              <div className="location-detail-item">
                <div className="location-detail-icon">
                  <FaClock />
                </div>

                <div>
                  <span>Opening Hours</span>
                  <strong>Call ahead for today’s hours</strong>
                  <p>We will confirm opening times before you travel.</p>
                </div>
              </div>

              <div className="location-detail-item">
                <div className="location-detail-icon">
                  <FaPhone />
                </div>

                <div>
                  <span>Phone</span>
                  <a href="tel:+256753743165">+256 753 743 165</a>
                  <p>Call to ask about sizes, stock, and directions.</p>
                </div>
              </div>

              <div className="location-detail-item">
                <div className="location-detail-icon">
                  <FaWhatsapp />
                </div>

                <div>
                  <span>WhatsApp</span>
                  <a
                    href="https://wa.me/256753743165"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Chat with us on WhatsApp
                  </a>
                  <p>Message the store for quick assistance.</p>
                </div>
              </div>

              <div className="location-detail-item">
                <div className="location-detail-icon">
                  <FaCar />
                </div>

                <div>
                  <span>Arrival</span>
                  <strong>Easy access from Kajjansi and Entebbe Road</strong>
                  <p>Confirm parking or nearby drop-off details with the store.</p>
                </div>
              </div>
            </div>

            <div className="location-map-actions">
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=0.21920699998617685,32.54459926960041"
                target="_blank"
                rel="noreferrer"
                className="location-primary-button"
              >
                Get Directions
                <span aria-hidden="true">→</span>
              </a>

              <a
                href="https://wa.me/256753743165"
                target="_blank"
                rel="noreferrer"
                className="location-secondary-button"
              >
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          WHY VISIT
      ========================= */}

      <section className="location-benefits-section">
        <div className="location-benefits-container">
          <div className="location-benefits-heading">
            <p className="location-eyebrow">The Store Experience</p>

            <h2>Why Visit Us In Person?</h2>

            <p>
              Shopping in store gives you the chance to see, compare, and try
              the collections before choosing the pair that feels right.
            </p>
          </div>

          <div className="location-benefits-grid">
            <article className="location-benefit-card">
              <span>01</span>
              <FaShoePrints />
              <h3>Try Before You Buy</h3>
              <p>
                Check the fit, comfort, and appearance before making your final
                choice.
              </p>
            </article>

            <article className="location-benefit-card">
              <span>02</span>
              <FaLocationDot />
              <h3>Personal Assistance</h3>
              <p>
                Receive friendly guidance with sizing, styles, and product
                availability.
              </p>
            </article>

            <article className="location-benefit-card">
              <span>03</span>
              <FaClock />
              <h3>Discover New Arrivals</h3>
              <p>
                See fresh stock and new collections as they arrive throughout
                the year.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* =========================
          FINAL CTA
      ========================= */}

      <section className="location-final-section">
        <div className="location-final-content">
          <p className="location-eyebrow location-eyebrow-light">
            We Look Forward to Seeing You
          </p>

          <h2>Come In, Explore, and Find Your Next Favourite Pair</h2>

          <p>
            Visit Treasures Shoe World and experience the collections in
            person. Our team is ready to help you find footwear that fits your
            style and confidence.
          </p>

          <div className="location-final-actions">
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=0.21920699998617685,32.54459926960041"
              target="_blank"
              rel="noreferrer"
              className="location-primary-button"
            >
              Get Directions
              <span aria-hidden="true">→</span>
            </a>

            <Link to="/products" className="location-outline-button">
              Shop Online
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default StoreLocator;
