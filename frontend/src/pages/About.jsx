import { Link } from "react-router-dom";
import {
  FaArrowDown,
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";
import { SiTiktok } from "react-icons/si";
import "./About.css";

import heroImage from "../assets/about/about-hero.jpg";
import founderImage from "../assets/about/founder.jpg";
import freshCollectionImage from "../assets/about/fresh-collection.jpeg";

const About = () => {
  const scrollToFounder = () => {
    const founderSection = document.getElementById("founder");

    founderSection?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <main className="about-page">
      {/* Hero Section */}
      <section
        className="about-hero"
        style={{
          backgroundImage: `url(${heroImage})`,
        }}
      >
        <div className="about-hero-overlay">
          <div className="about-hero-content">
            <p className="about-eyebrow">Our Story</p>

            <h1>Walking Dreams Into Reality</h1>

            <p className="about-hero-description">
              From a small online business founded in 2020 to a growing
              destination for authentic footwear, Treasures Shoe World was
              built through passion, perseverance, and a commitment to quality.
            </p>

            <button
              type="button"
              className="about-hero-button"
              onClick={scrollToFounder}
            >
              Explore Our Story
              <FaArrowDown aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section id="founder" className="founder-section">
        <div className="founder-container">
          <div className="founder-image-wrapper">
            <img
              className="founder-image"
              src={founderImage}
              alt="Treasure Kabakama, founder of Treasures Shoe World"
            />

            <div className="founder-image-label">
              <span>Founder</span>
              <strong>Treasures Shoe World</strong>
            </div>
          </div>

          <div className="founder-content">
            <p className="section-eyebrow">Meet the Founder</p>

            <h2>Treasure Kabakama</h2>

            <p>
              Born and raised in <strong>Lweza, Kajjansi</strong>, Treasure
              Kabakama is a young entrepreneur with a passion for fashion,
              quality, and helping people feel confident in what they wear.
            </p>

            <p>
              In 2020, she started Treasures Shoe World as a small online
              business with a simple goal: to provide customers with stylish,
              authentic, and carefully selected footwear they could trust.
            </p>

            <p>
              Through consistency, personal service, and the support of loyal
              customers, the business grew from an online store into a physical
              shopping destination. Today, Treasures Shoe World serves
              customers both online and in-store.
            </p>

            <p>
              Many collections are imported from trusted international
              suppliers, while selected styles are sourced from reputable
              suppliers around Kampala. New shipments arrive approximately
              every three months, bringing fresh designs, quality materials,
              and new choices for customers.
            </p>

            <blockquote className="founder-quote">
              “Every pair tells a story, and every customer becomes part of
              ours.”
            </blockquote>

            <div className="founder-signature">
              <strong>Treasure Kabakama</strong>
              <span>Founder, Treasures Shoe World</span>
            </div>
          </div>
        </div>
      </section>

    


{/* =========================
    BRAND STORY TIMELINE
========================= */}

<section className="timeline-section">
  <div className="timeline-heading">
    <p className="section-eyebrow">Our Journey</p>

    <h2>From a Small Online Store to a Growing Brand</h2>

    <p>
      Treasures Shoe World has grown one step at a time through consistency,
      customer trust, and a strong commitment to quality footwear.
    </p>
  </div>

  <div className="timeline">
    <div className="timeline-item">
      <div className="timeline-marker">
        <span>2020</span>
      </div>

      <div className="timeline-content">
        <h3>The Beginning</h3>

        <p>
          Treasures Shoe World began as a small online business founded by
          Treasure Kabakama, serving customers through social media and direct
          orders.
        </p>
      </div>
    </div>

    <div className="timeline-item">
      <div className="timeline-marker">
        <span>2021</span>
      </div>

      <div className="timeline-content">
        <h3>Building Customer Trust</h3>

        <p>
          Through personal service, carefully selected products, and customer
          recommendations, the brand began building a loyal community.
        </p>
      </div>
    </div>

    <div className="timeline-item">
      <div className="timeline-marker">
        <span>2023</span>
      </div>

      <div className="timeline-content">
        <h3>Expanding the Collection</h3>

        <p>
          The product range expanded to include more imported collections and
          selected footwear sourced from trusted suppliers around Kampala.
        </p>
      </div>
    </div>

    <div className="timeline-item">
      <div className="timeline-marker">
        <span>Today</span>
      </div>

      <div className="timeline-content">
        <h3>Online and In-Store</h3>

        <p>
          Today, customers can shop online or visit the physical location while
          enjoying fresh collections introduced approximately every three
          months.
        </p>
      </div>
    </div>
  </div>
</section>



{/* =========================
    MISSION & VISION
========================= */}

<section className="mission-vision-section">
  <div className="mission-vision-heading">
    <p className="section-eyebrow">What Drives Us</p>

    <h2>Built on Purpose, Guided by Vision</h2>

    <p>
      Treasures Shoe World is more than a place to buy shoes. It is a growing
      brand built around confidence, quality, and meaningful customer
      experiences.
    </p>
  </div>

  <div className="mission-vision-grid">
    <article className="mission-vision-card">
      <span className="mission-vision-number">01</span>

      <p className="mission-vision-label">Our Mission</p>

      <h3>Helping Every Customer Walk With Confidence</h3>

      <p>
        Our mission is to provide stylish, authentic, and carefully selected
        footwear that brings together quality, comfort, and value.
      </p>

      <p>
        We aim to make every customer feel welcomed, understood, and confident
        in every pair they choose.
      </p>
    </article>

    <article className="mission-vision-card">
      <span className="mission-vision-number">02</span>

      <p className="mission-vision-label">Our Vision</p>

      <h3>Becoming a Trusted Footwear Brand Across Uganda</h3>

      <p>
        Our vision is to grow Treasures Shoe World into one of Uganda’s most
        trusted destinations for quality footwear.
      </p>

      <p>
        We hope to continue expanding our collections, strengthening our online
        presence, and serving more customers both locally and beyond.
      </p>
    </article>
  </div>
</section>


{/* =========================
    BRAND STATISTICS
========================= */}

<section className="stats-section">
  <div className="stats-container">
    <div className="stats-heading">
      <p className="section-eyebrow">Our Growth</p>

      <h2>A Journey Built One Step at a Time</h2>

      <p>
        From a small online beginning to a growing footwear destination,
        Treasures Shoe World continues to move forward with purpose.
      </p>
    </div>

    <div className="stats-grid">
      <article className="stat-card">
        <span className="stat-value">2020</span>
        <h3>Founded</h3>
        <p>
          The year Treasures Shoe World began as an online footwear business.
        </p>
      </article>

      <article className="stat-card">
        <span className="stat-value">3</span>
        <h3>Months</h3>
        <p>
          New shipments and fresh collections are introduced approximately
          every three months.
        </p>
      </article>

      <article className="stat-card">
        <span className="stat-value">2</span>
        <h3>Ways to Shop</h3>
        <p>
          Customers can discover the collections both online and in-store.
        </p>
      </article>

      <article className="stat-card">
        <span className="stat-value">∞</span>
        <h3>Growing Every Day</h3>
        <p>
          Every order, recommendation, and returning customer helps the brand
          continue growing.
        </p>
      </article>
    </div>
  </div>
</section>

{/* =========================
    FRESH COLLECTIONS
========================= */}

<section className="fresh-collections-section">
  <div className="fresh-collections-container">
    <div className="fresh-collections-image">
      <img
        src={freshCollectionImage}
        alt="Fresh footwear collection at Treasures Shoe World"
      />

      <div className="fresh-collections-badge">
        <span>Fresh Arrivals</span>
        <strong>Every 3 Months</strong>
      </div>
    </div>

    <div className="fresh-collections-content">
      <p className="section-eyebrow">Fresh Collections</p>

      <h2>New Styles, Carefully Selected</h2>

      <p>
        At Treasures Shoe World, every collection is selected with style,
        quality, and customer confidence in mind.
      </p>

      <p>
        Many of our shoes are imported from abroad, while other carefully
        selected designs are sourced from trusted suppliers around Kampala.
      </p>

      <p>
        New shipments arrive approximately every three months, giving our
        customers something fresh and exciting to discover throughout the year.
      </p>

      <div className="collection-details">
        <div>
          <span>01</span>
          <p>Imported footwear collections</p>
        </div>

        <div>
          <span>02</span>
          <p>Trusted Kampala suppliers</p>
        </div>

        <div>
          <span>03</span>
          <p>Fresh arrivals throughout the year</p>
        </div>
      </div>
    </div>
  </div>
</section>

{/* =========================
    SOCIAL MEDIA
========================= */}

<section className="social-section">
  <div className="social-container">
    <div className="social-heading">
      <p className="section-eyebrow">Stay Connected</p>

      <h2>Follow the Journey</h2>

      <p>
        Keep up with new arrivals, behind-the-scenes moments, store updates,
        and the latest styles from Treasures Shoe World.
      </p>
    </div>

    <div className="social-grid">
      <a
        href="https://www.instagram.com/treasures_shoe_world?igsh=eWtmOHp4M3hxdmYw"
        target="_blank"
        rel="noreferrer"
        className="social-card"
      >
        <span className="social-platform">
          <span className="social-icon social-icon-instagram" aria-hidden="true">
            <FaInstagram />
          </span>
          Instagram
        </span>
        <h3>See Our Latest Arrivals</h3>
        <p>
          Explore new footwear, customer favorites, and style inspiration.
        </p>
        <span className="social-arrow">→</span>
      </a>

      <a
        href="https://www.tiktok.com/@treasuresshoeworld?_r=1&_t=ZS-98QNnaDVhkV"
        target="_blank"
        rel="noreferrer"
        className="social-card"
      >
        <span className="social-platform">
          <span className="social-icon social-icon-tiktok" aria-hidden="true">
            <SiTiktok />
          </span>
          TikTok
        </span>
        <h3>Behind the Scenes</h3>
        <p>
          Watch product showcases, new stock videos, and moments from the store.
        </p>
        <span className="social-arrow">→</span>
      </a>

      <a
        href="https://www.facebook.com/profile.php?id=100063138345803"
        target="_blank"
        rel="noreferrer"
        className="social-card"
      >
        <span className="social-platform">
          <span className="social-icon social-icon-facebook" aria-hidden="true">
            <FaFacebookF />
          </span>
          Facebook
        </span>
        <h3>Join Our Community</h3>
        <p>
          Stay informed about collections, announcements, and business updates.
        </p>
        <span className="social-arrow">→</span>
      </a>

      <a
        href="https://wa.me/+256753743165"
        target="_blank"
        rel="noreferrer"
        className="social-card"
      >
        <span className="social-platform">
          <span className="social-icon social-icon-whatsapp" aria-hidden="true">
            <FaWhatsapp />
          </span>
          WhatsApp
        </span>
        <h3>Talk With Us</h3>
        <p>
          Ask about sizes, availability, deliveries, and current collections.
        </p>
        <span className="social-arrow">→</span>
      </a>
    </div>
  </div>
</section>

{/* =========================
    FINAL CALL TO ACTION
========================= */}

<section className="about-final-section">
  <div className="about-final-overlay">
    <div className="about-final-content">
      <div className="about-final-slogan">
        <span>Walk with confidence.</span>
        <strong>Walk with Treasures.</strong>
      </div>

      <Link to="/products" className="about-final-button">
        Explore Our Collection
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  </div>
</section>
    </main>
  );
};

export default About;
