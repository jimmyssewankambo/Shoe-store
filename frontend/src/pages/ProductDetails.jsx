import { useEffect, useState } from "react";
import { FiHeart, FiMinus, FiPlus } from "react-icons/fi";
import { FaHeart } from "react-icons/fa6";
import { Link, useParams } from "react-router-dom";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
  shoppingBenefits,
} from "../data/products.js";
import { useCart } from "../context/useCart.js";
import { useFavorites } from "../context/useFavorites.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./ProductDetails.css";
import { useProducts } from "../context/ProductContext.jsx";

function ProductDetails() {
  const { id } = useParams();
  const { products, loading, error } = useProducts();

  const productId = Number(id);
  const product = products.find((item) => item.id === productId);

  if (loading) {
    return (
      <section className="product-details-page" aria-busy="true">
        <div className="product-details-shell">
          <div className="product-details-empty">
            <p className="product-details-label">Treasures</p>
            <h1>Loading Product...</h1>
            <p>Preparing your selected shoe.</p>
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="product-details-page">
        <div className="product-details-shell">
          <div className="product-details-empty" role="alert">
            <h1>Unable to load product</h1>
            <p>Please try again in a moment.</p>
            <button
              type="button"
              className="luxury-btn product-details-empty-link"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="product-details-page">
        <div className="product-details-shell">
          <div className="product-details-empty">
            <p className="product-details-label">Product</p>
            <h1>Product not found</h1>
            <p>
              The shoe you selected is not available in the current catalog.
            </p>
            <Link
              to="/products"
              className="luxury-btn product-details-empty-link"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <ProductDetailsView key={product.id} product={product} />;
}

function ProductDetailsView({ product }) {
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [selectedImage, setSelectedImage] = useState(
    () => product.gallery?.[0] ?? product.image,
  );
  const [selectedQuantity, setSelectedQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(
    () => product.variants?.find((variant) => variant.stock > 0)?.size ?? null,
  );
  const selectedVariant = product.variants?.find(
    (variant) => variant.size === selectedSize,
  );

  const availableStock = selectedVariant?.stock ?? 0;

  const isOutOfStock = availableStock <= 0;
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, []);

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };

  const favoriteActive = isFavorite(product.id);
  const relatedProducts = products
    .filter(
      (item) => item.id !== product.id && item.category === product.category,
    )
    .slice(0, 4);

  return (
    <section className="product-details-page">
      <div className="product-details-shell">
        <Link
          to={`/products?category=${product.category}`}
          className="product-details-back"
        >
          Back to {categoryLabelMap[product.category] || "Products"}
        </Link>

        <div className="product-details-layout">
          <div className="product-gallery-panel">
            <div className="product-details-image-wrap">
              {product.oldPrice && (
                <span className="product-details-badge">Sale</span>
              )}
              <img
                src={selectedImage || product.image}
                alt={product.name}
                className="product-details-image"
                onError={handleImageError}
              />
            </div>

            <div className="product-gallery-thumbs">
              {product.gallery.map((image, index) => (
                <button
                  key={`${product.id}-${index}`}
                  type="button"
                  className={`product-gallery-thumb ${
                    selectedImage === image ? "active" : ""
                  }`}
                  onClick={() => setSelectedImage(image)}
                >
                  <img
                    src={image}
                    alt={`${product.name} angle ${index + 1}`}
                    onError={handleImageError}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="product-details-panel">
            <p className="product-details-label">
              {categoryLabelMap[product.category] || product.category}
            </p>
            <h1>{product.name}</h1>
            <p className="product-details-story">{product.story}</p>

            <div className="product-details-price-row">
              <span className="product-details-price">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <span className="product-details-old-price">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
            </div>

            <div className="product-details-section">
              <div className="product-details-section-head">
                <span>Size (EU)</span>
                {selectedSize && (
                  <p>Selected: {formatSizeLabel(selectedSize)}</p>
                )}
              </div>

              <div className="product-size-grid">
                {product.sizes.map((size) => {
                  const variant = product.variants?.find(
                    (item) => item.size === size,
                  );

                  const outOfStock = !variant || variant.stock <= 0;

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock}
                      className={`product-size-chip ${
                        selectedSize === size ? "active" : ""
                      } ${outOfStock ? "out-of-stock" : ""}`}
                      onClick={() => {
                        setSelectedSize(size);
                        setSelectedQuantity(1);
                      }}
                      title={outOfStock ? "Out of stock" : "Available"}
                    >
                      {formatSizeLabel(size)}
                    </button>
                  );
                })}
              </div>

              <p
                className={`product-stock-status ${
                  isOutOfStock
                    ? "unavailable"
                    : availableStock <= 5
                      ? "low-stock"
                      : "in-stock"
                }`}
              >
                {isOutOfStock
                  ? "Out of stock"
                  : availableStock <= 5
                    ? `Only ${availableStock} pairs left!`
                    : `${availableStock} pairs in stock`}
              </p>
            </div>

            <div className="product-details-section">
              <div className="product-details-section-head">
                <span>Quantity</span>
              </div>

              <div className="product-quantity-stepper">
                <button
                  type="button"
                  disabled={selectedQuantity <= 1 || isOutOfStock}
                  onClick={() =>
                    setSelectedQuantity((currentQuantity) =>
                      Math.max(1, currentQuantity - 1),
                    )
                  }
                  aria-label="Decrease quantity"
                >
                  <FiMinus />
                </button>

                <span>{isOutOfStock ? 0 : selectedQuantity}</span>

                <button
                  type="button"
                  disabled={isOutOfStock || selectedQuantity >= availableStock}
                  onClick={() =>
                    setSelectedQuantity((currentQuantity) =>
                      Math.min(currentQuantity + 1, availableStock),
                    )
                  }
                  aria-label="Increase quantity"
                >
                  <FiPlus />
                </button>
              </div>
            </div>

            <button
              type="button"
              className="luxury-btn product-details-action"
              disabled={isOutOfStock || selectedQuantity > availableStock}
              onClick={() =>
                addToCart(product, {
                  quantity: selectedQuantity,
                  selectedSize,
                })
              }
            >
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </button>

            <p className="product-details-microcopy">{product.microcopy}</p>

            <div className="product-highlights-grid">
              {product.highlights.map((highlight) => (
                <div key={highlight} className="product-highlight-card">
                  <p>{highlight}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="product-trust-grid">
          {shoppingBenefits.map((benefit) => (
            <article key={benefit.title} className="product-trust-card">
              <p className="product-trust-title">{benefit.title}</p>
              <p className="product-trust-copy">{benefit.copy}</p>
            </article>
          ))}
        </div>

        <section className="related-products-section">
          <div className="related-products-head">
            <div>
              <p className="product-details-label">Related Styles</p>
              <h2>Continue the collection</h2>
            </div>
            <p>More pieces selected from the same world of style.</p>
          </div>

          <div className="related-products-grid">
            {relatedProducts.map((relatedProduct) => (
              <article key={relatedProduct.id} className="related-product-card">
                <Link
                  to={`/product/${relatedProduct.id}`}
                  className="related-product-link"
                >
                  <div className="related-product-image-wrap">
                    <img
                      src={relatedProduct.image}
                      alt={relatedProduct.name}
                      className="related-product-image"
                      onError={handleImageError}
                    />
                  </div>

                  <div className="related-product-content">
                    <p className="related-product-category">
                      {categoryLabelMap[relatedProduct.category] ||
                        relatedProduct.category}
                    </p>
                    <h3>{relatedProduct.name}</h3>
                    <p className="related-product-description">
                      {relatedProduct.description}
                    </p>
                    <span className="related-product-price">
                      {formatPrice(relatedProduct.price)}
                    </span>
                  </div>
                </Link>

                <div className="related-product-actions">
                  <Link
                    to={`/product/${relatedProduct.id}`}
                    className="luxury-btn related-product-view"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    className="luxury-btn related-product-add"
                    onClick={() => addToCart(relatedProduct)}
                  >
                    Add to Cart
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}

export default ProductDetails;

/* Inventory availability */
