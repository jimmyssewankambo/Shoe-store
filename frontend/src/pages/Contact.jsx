import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiInstagram,
  FiMapPin,
  FiMessageCircle,
  FiPhone,
} from "react-icons/fi";
import { FaFacebookF, FaTiktok } from "react-icons/fa6";
import storeImage from "../assets/location/location-store.jpg.jpg";
import "./Contact.css";

const PHONE_DISPLAY = "+256 753 743 165";
const PHONE_NUMBER = "256753743165";

function Contact() {
  const [form, setForm] = useState({ name: "", subject: "", message: "" });

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const startWhatsAppChat = (event) => {
    event.preventDefault();

    const subject = form.subject || "General question";
    const greeting = form.name.trim() ? `Hi, I’m ${form.name.trim()}.` : "Hi!";
    const message = `${greeting}\n\n${subject}\n${form.message.trim()}`;
    window.open(
      `https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-copy">
          <p className="contact-kicker">Contact Treasures</p>
          <h1>Let’s find the right pair.</h1>
          <p>
            Ask about a size, check what is in stock, arrange delivery, or get
            directions to our Lweza store. You’ll speak directly with our team.
          </p>
        </div>

        <div className="contact-quick-row" aria-label="Quick contact options">
          <a href={`https://wa.me/${PHONE_NUMBER}`} target="_blank" rel="noreferrer">
            <FiMessageCircle aria-hidden="true" />
            <span><small>WhatsApp</small>Start a chat</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
          <a href={`tel:+${PHONE_NUMBER}`}>
            <FiPhone aria-hidden="true" />
            <span><small>Call us</small>{PHONE_DISPLAY}</span>
            <FiArrowUpRight aria-hidden="true" />
          </a>
          <Link to="/store-locator">
            <FiMapPin aria-hidden="true" />
            <span><small>Visit us</small>Lweza, Kajjansi</span>
            <FiArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="contact-conversation">
        <div className="contact-photo-panel">
          <img src={storeImage} alt="Treasures Shoe World storefront in Lweza" />
          <div className="contact-photo-caption">
            <span>Our store</span>
            <strong>Lweza, Kajjansi</strong>
            <p>Just off Entebbe Road. Open the map for the exact building.</p>
            <Link to="/store-locator">View store & directions <span>→</span></Link>
          </div>
        </div>

        <div className="contact-form-wrap">
          <p className="contact-kicker">Send a message</p>
          <h2>What can we help you with?</h2>
          <p className="contact-form-intro">
            This opens WhatsApp with your message ready to send—quick, simple,
            and no waiting for an email inbox.
          </p>

          <form className="contact-form" onSubmit={startWhatsAppChat}>
            <label>
              <span>Your name <small>optional</small></span>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={updateField}
                placeholder="How should we address you?"
              />
            </label>

            <label>
              <span>I’m asking about</span>
              <select name="subject" value={form.subject} onChange={updateField} required>
                <option value="" disabled>Choose one</option>
                <option value="Size or product availability">Size or product availability</option>
                <option value="An existing order">An existing order</option>
                <option value="Delivery or transportation">Delivery or transportation</option>
                <option value="Visiting the store">Visiting the store</option>
                <option value="General question">Something else</option>
              </select>
            </label>

            <label>
              <span>Your message</span>
              <textarea
                name="message"
                value={form.message}
                onChange={updateField}
                placeholder="Tell us the shoe name, size, order details, or anything else we should know."
                rows="5"
                required
              />
            </label>

            <button type="submit">
              Continue on WhatsApp
              <FiArrowUpRight aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>

      <section className="contact-notes">
        <div>
          <p className="contact-kicker">Before you message</p>
          <h2>A little detail helps us answer faster.</h2>
        </div>
        <ul>
          <li><span>01</span><p><strong>Checking a shoe?</strong> Include its name, colour, and your size.</p></li>
          <li><span>02</span><p><strong>Following up an order?</strong> Share the name and phone number used at checkout.</p></li>
          <li><span>03</span><p><strong>Planning a visit?</strong> Message or call ahead to confirm today’s opening time.</p></li>
        </ul>
      </section>

      <footer className="contact-socials">
        <p>See what’s new at Treasures Shoe World</p>
        <nav aria-label="Treasures Shoe World social media">
          <a href="https://www.instagram.com/treasures_shoe_world?igsh=eWtmOHp4M3hxdmYw" target="_blank" rel="noreferrer"><FiInstagram /> Instagram</a>
          <a href="https://www.tiktok.com/@treasuresshoeworld?_r=1&_t=ZS-98QNnaDVhkV" target="_blank" rel="noreferrer"><FaTiktok /> TikTok</a>
          <a href="https://www.facebook.com/profile.php?id=100063138345803" target="_blank" rel="noreferrer"><FaFacebookF /> Facebook</a>
        </nav>
      </footer>
    </main>
  );
}

export default Contact;
