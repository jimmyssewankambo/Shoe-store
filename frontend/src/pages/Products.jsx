import { useEffect, useState } from "react";
import { FiHeart, FiSearch } from "react-icons/fi";
import { FaHeart } from "react-icons/fa6";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../context/useCart.js";
import { useFavorites } from "../context/useFavorites.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import {
  categoryLabelMap,
  categoryOptions,
  collectionTitleMap,
  formatPrice,
  products,
  sortOptions,
} from "../data/products.js";
import "./Products.css";

function Products() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useFavorites();
  const categoryParam = searchParams.get("category");
  const sortParam = searchParams.get("sort");
  const searchQuery = searchParams.get("q") || "";
  const trimmedSearchQuery = searchQuery.trim();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!Array.isArray(products)) {
        setError(
          "The collection is temporarily unavailable. Please try again in a moment."
        );
      }

      setIsLoading(false);
    }, 700);

    return () => window.clearTimeout(timer);
  }, []);

  const selectedCategory = categoryOptions.some(
    (option) => option.value === categoryParam
  )
    ? categoryParam
    : "all";
  const selectedSort = sortOptions.some((option) => option.value === sortParam)
    ? sortParam
    : "featured";

  const updateSearchParams = (updates) => {
    const nextParams = new URLSearchParams(searchParams);

    Object.entries(updates).forEach(([key, value]) => {
      if (
        value === undefined ||
        value === null ||
        value === "" ||
        (key === "category" && value === "all") ||
        (key === "sort" && value === "featured")
      ) {
        nextParams.delete(key);
        return;
      }

      nextParams.set(key, value);
    });

    setSearchParams(nextParams);
  };

  let visibleProducts = products;

  if (selectedCategory !== "all") {
    visibleProducts = visibleProducts.filter(
      (product) => product.category === selectedCategory
    );
  }

  if (trimmedSearchQuery) {
    const normalizedSearch = trimmedSearchQuery.toLowerCase();

    visibleProducts = visibleProducts.filter((product) => {
      const searchableText = [
        product.name,
        categoryLabelMap[product.category],
        product.description,
        product.story,
        ...(product.tags ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }

  visibleProducts = [...visibleProducts].sort((firstProduct, secondProduct) => {
    switch (selectedSort) {
      case "price-asc":
        return firstProduct.price - secondProduct.price;
      case "price-desc":
        return secondProduct.price - firstProduct.price;
      case "name-asc":
        return firstProduct.name.localeCompare(secondProduct.name);
      case "name-desc":
        return secondProduct.name.localeCompare(firstProduct.name);
      case "featured":
      default:
        return firstProduct.featuredRank - secondProduct.featuredRank;
    }
  });

  const heading =
    trimmedSearchQuery.length > 0
      ? "Search Results"
      : collectionTitleMap[selectedCategory] || "All Products";
  const countLabel =
    trimmedSearchQuery.length > 0
      ? `${visibleProducts.length} result${visibleProducts.length !== 1 ? "s" : ""} for "${trimmedSearchQuery}"`
      : `${visibleProducts.length} product${visibleProducts.length !== 1 ? "s" : ""}`;

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };

  if (isLoading) {
    return (
      <main className="products-page products-status-page" aria-busy="true">
        <section className="products-status-section">
          <p className="products-status-eyebrow">Loading Collection</p>
          <div className="products-loading-grid" aria-label="Loading products">
            {Array.from({ length: 8 }).map((_, index) => (
              <div className="product-skeleton" key={index} aria-hidden="true">
                <div className="product-skeleton-image" />
                <div className="product-skeleton-line product-skeleton-line-short" />
                <div className="product-skeleton-line" />
                <div className="product-skeleton-line product-skeleton-line-price" />
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="products-page products-status-page">
        <section className="products-status-section">
          <div className="products-error-state" role="alert">
            <p className="products-status-eyebrow">Something Went Wrong</p>
            <h1>We Couldn’t Load the Collection</h1>
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>
              Try Again
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <section className="products-page">
      <div className="products-hero">
        <p className="products-label">Treasures</p>
        <h1>{heading}</h1>
        <p className="products-count">{countLabel}</p>
      </div>

      <div className="products-toolbar">
        <label className="products-search-panel">
          <span className="products-toolbar-label">Search</span>
          <span className="products-search-field">
            <FiSearch className="products-search-icon" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) =>
                updateSearchParams({ q: event.target.value })
              }
              placeholder="Search by name, collection, or style"
            />
          </span>
        </label>

        <div className="products-filter-panel">
          <span className="products-toolbar-label">Category</span>
          <div className="products-filter-chips" aria-label="Filter by category">
            {categoryOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`products-filter-chip ${
                  selectedCategory === option.value ? "active" : ""
                }`}
                onClick={() => updateSearchParams({ category: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <label className="products-sort-panel">
          <span className="products-toolbar-label">Sort</span>
          <select
            value={selectedSort}
            onChange={(event) => updateSearchParams({ sort: event.target.value })}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visibleProducts.length > 0 ? (
        <div className="products-grid">
          {visibleProducts.map((product) => {
            const favoriteActive = isFavorite(product.id);

            return (
              <article key={product.id} className="product-card catalog-card">
                <div className="product-card-media catalog-card-media">
                  <button
                    type="button"
                    className={`favorite-toggle product-favorite catalog-card-favorite ${
                      favoriteActive ? "is-active" : ""
                    }`}
                    onClick={() => toggleFavorite(product)}
                    aria-label={
                      favoriteActive
                        ? `Remove ${product.name} from favorites`
                        : `Save ${product.name} to favorites`
                    }
                  >
                    {favoriteActive ? <FaHeart /> : <FiHeart />}
                  </button>

                  <Link
                    to={`/product/${product.id}`}
                    className="product-card-image-link catalog-card-media-link"
                    aria-label={`View image for ${product.name}`}
                  >
                    <div className="product-image-wrap catalog-card-image-wrap">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="product-image catalog-card-image"
                        onError={handleImageError}
                      />
                      {product.oldPrice && (
                        <span className="product-badge">Sale</span>
                      )}
                    </div>
                  </Link>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  className="product-card-link"
                  aria-label={`View details for ${product.name}`}
                >
                  <div className="product-info">
                    <p className="product-category">
                      {categoryLabelMap[product.category] || product.category}
                    </p>
                    <h3>{product.name}</h3>
                    <p className="product-description">{product.description}</p>

                    <div className="product-bottom">
                      <div className="product-price-stack">
                        <span className="product-price">
                          {formatPrice(product.price)}
                        </span>
                        {product.oldPrice && (
                          <span className="product-old-price">
                            {formatPrice(product.oldPrice)}
                          </span>
                        )}
                      </div>

                      <span className="product-link">View Product</span>
                    </div>
                  </div>
                </Link>

                <button
                  type="button"
                  className="luxury-btn add-cart-btn"
                  onClick={() => addToCart(product)}
                >
                  Add to Cart
                </button>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="products-empty products-empty-state">
          <p className="products-status-eyebrow">No Matches Found</p>
          <h2>We Couldn’t Find That Perfect Pair</h2>
          <p>
            Try changing your search, category, or sorting to explore more products.
          </p>
          <button
            type="button"
            className="luxury-btn products-reset-btn"
            onClick={() => setSearchParams(new URLSearchParams())}
          >
            Reset Discovery
          </button>
        </div>
      )}
    </section>
  );
}

export default Products;
