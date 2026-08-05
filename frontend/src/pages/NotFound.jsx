import { Link } from "react-router-dom";
import { FaArrowLeft, FaBagShopping } from "react-icons/fa6";
import "./NotFound.css";

const NotFound = () => {
  return (
    <main className="not-found-page">
      <div className="not-found-glow not-found-glow-one" />
      <div className="not-found-glow not-found-glow-two" />

      <section className="not-found-content">
        <p className="not-found-eyebrow">Treasures Shoe World</p>

        <div className="not-found-code" aria-hidden="true">
          <span>4</span>

          <div className="not-found-shoe-circle">
            <FaBagShopping />
          </div>

          <span>4</span>
        </div>

        <h1>This Page Has Walked Away</h1>

        <p className="not-found-description">
          The page you are looking for may have been moved, removed, or the
          address may have been entered incorrectly.
        </p>

        <div className="not-found-actions">
          <Link to="/" className="not-found-primary-button">
            <FaArrowLeft aria-hidden="true" />
            Return Home
          </Link>

          <Link to="/products" className="not-found-secondary-button">
            Explore Collection
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="not-found-divider" />

        <p className="not-found-message">
          Walk with confidence. Walk with Treasures.
        </p>
      </section>
    </main>
  );
};

export default NotFound;