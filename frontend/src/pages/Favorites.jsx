import { useProducts } from "../context/ProductContext.jsx";
import { FaHeart } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { useCart } from "../context/useCart.js";
import { useFavorites } from "../context/useFavorites.js";
import {
  categoryLabelMap,
  formatPrice,
} from "../data/products.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./Favorites.css";

function Favorites() {
  const { loading, error } = useProducts();
  const { addToCart } = useCart();
  const { clearFavorites, favoriteItems, toggleFavorite } = useFavorites();

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };


if (loading || error) {
  return (
    <section className="favorites-page">
      <div className="favorites-shell">
        <div className="favorites-empty">
          <p className="favorites-label">Saved Items</p>

          <h1>
            {loading
              ? "Loading your favorites..."
              : "Unable to load your favorites"}
          </h1>

          {error && (
            <button
              type="button"
              className="luxury-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

  if (!favoriteItems.length) {
    return (
      <section className="favorites-page">
        <div className="favorites-shell">
          <div className="favorites-empty">
            <p className="favorites-label">Saved Items</p>
            <h1>Your favorites list is still empty</h1>
            <p>
              Save the pairs that catch your eye and build a collection you can
              revisit anytime.
            </p>
            <Link to="/products" className="luxury-btn favorites-empty-link">
              Explore products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="favorites-page">
      <div className="favorites-shell">
        <div className="favorites-header">
          <div>
            <p className="favorites-label">Saved Items</p>
            <h1>{favoriteItems.length} favorite{favoriteItems.length !== 1 ? "s" : ""} curated</h1>
            <p className="favorites-copy">
              Keep the styles you love close, compare them with ease, and move
              your top picks straight into the cart.
            </p>
          </div>

          <button
            type="button"
            className="favorites-clear"
            onClick={clearFavorites}
          >
            Clear saved
          </button>
        </div>

        <div className="favorites-grid">
          {favoriteItems.map((product) => (
            <article key={product.id} className="favorites-card catalog-card">
              <div className="favorites-card-media catalog-card-media">
                <button
                  type="button"
                  className="favorite-toggle favorites-heart catalog-card-favorite is-active"
                  onClick={() => toggleFavorite(product)}
                  aria-label={`Remove ${product.name} from favorites`}
                >
                  <FaHeart />
                </button>

                <Link
                  to={`/product/${product.id}`}
                  className="favorites-card-link favorites-card-media-link catalog-card-media-link"
                  aria-label={`View ${product.name}`}
                >
                  <div className="favorites-image-wrap catalog-card-image-wrap">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="favorites-image catalog-card-image"
                      onError={handleImageError}
                    />
                  </div>
                </Link>
              </div>

              <Link
                to={`/product/${product.id}`}
                className="favorites-card-link favorites-card-copy-link"
                aria-label={`View details for ${product.name}`}
              >
                <div className="favorites-content">
                  <p className="favorites-category">
                    {categoryLabelMap[product.category] || product.category}
                  </p>
                  <h2>{product.name}</h2>
                  <p className="favorites-description">{product.description}</p>
                  <div className="favorites-pricing">
                    <span className="favorites-price">
                      {formatPrice(product.price)}
                    </span>
                    {product.oldPrice && (
                      <span className="favorites-old-price">
                        {formatPrice(product.oldPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>

              <div className="favorites-actions">
                <Link
                  to={`/product/${product.id}`}
                  className="luxury-btn favorites-view-btn"
                >
                  View Product
                </Link>

              
<button
  type="button"
  className="luxury-btn favorites-add-btn"
  disabled={
    !product.variants?.some(
      (variant) => variant.stock > 0
    )
  }
  onClick={() => addToCart(product)}
>
  {product.variants?.some(
    (variant) => variant.stock > 0
  )
    ? "Add to Cart"
    : "Out of Stock"}
</button>

              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Favorites;
