import { useProducts } from "../context/ProductContext.jsx";
import { Link } from "react-router-dom";
import { categoryLabelMap, formatPrice, formatSizeLabel } from "../data/products.js";
import { useCart } from "../context/useCart.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./Cart.css";

function Cart() {
  const { loading, error } = useProducts();
  const {
    cartCount,
    cartItems,
    cartTotal,
    clearCart,
    removeFromCart,
    updateQuantity,
  } = useCart();

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };


if (loading || error) {
  return (
    <section className="cart-page">
      <div className="cart-shell">
        <div className="cart-empty">
          <p className="cart-label">Your Cart</p>

          <h1>
            {loading
              ? "Updating your cart..."
              : "Unable to load your cart"}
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

  if (!cartItems.length) {
    return (
      <section className="cart-page">
        <div className="cart-shell">
          <div className="cart-empty">
            <p className="cart-label">Your Cart</p>
            <h1>Your cart is empty</h1>
            <p>Start building your next rotation and the pieces you add will show up here.</p>
            <Link to="/products" className="luxury-btn cart-empty-link">
              Browse products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="cart-page">
      <div className="cart-shell">
        <div className="cart-header">
          <div>
            <p className="cart-label">Your Cart</p>
            <h1>{cartCount} item{cartCount !== 1 ? "s" : ""} selected</h1>
            <p className="cart-copy">
              Review your picks, adjust quantities, and keep your lineup moving.
            </p>
          </div>

          <button type="button" className="cart-clear" onClick={clearCart}>
            Clear cart
          </button>
        </div>

        <div className="cart-layout">
          <div className="cart-list">
            {cartItems.map((item) => (
              <article key={item.itemKey} className="cart-item">
                <div className="cart-item-image-wrap">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="cart-item-image"
                    onError={handleImageError}
                  />
                </div>

                <div className="cart-item-content">
                  <p className="cart-item-category">
                    {categoryLabelMap[item.category] || item.category}
                  </p>
                  <h2>{item.name}</h2>
                  {item.selectedSize && (
                    <p className="cart-item-size">
                      Size {formatSizeLabel(item.selectedSize)}
                    </p>
                  )}
                  <p className="cart-item-description">{item.description}</p>

                  <div className="cart-item-actions">
                    <div className="cart-quantity" aria-label={`Quantity for ${item.name}`}>
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() =>
                          updateQuantity(item.itemKey, item.quantity - 1)
                        }
                      >
                        -
                      </button>
                      <span>{item.quantity}</span>
                     
<button
  type="button"
  aria-label={`Increase quantity of ${item.name}`}
  disabled={
    item.quantity >=
    (item.variants?.find(
      (variant) =>
        Number(variant.size) === Number(item.selectedSize)
    )?.stock ?? 0)
  }
  onClick={() =>
    updateQuantity(item.itemKey, item.quantity + 1)
  }
>
  +
</button>

                    </div>

                    <button
                      type="button"
                      className="cart-remove"
                      aria-label={`Remove ${item.name} from cart`}
                      onClick={() => removeFromCart(item.itemKey)}
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="cart-item-pricing">
                  <span className="cart-item-price">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                  {item.quantity > 1 && (
                    <span className="cart-item-unit">
                      {formatPrice(item.price)} each
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>

          <aside className="cart-summary">
            <p className="cart-label">Summary</p>
            <div className="cart-summary-row">
              <span>Items</span>
              <span>{cartCount}</span>
            </div>
            <div className="cart-summary-row">
              <span>Unique styles</span>
              <span>{cartItems.length}</span>
            </div>
            <div className="cart-summary-row cart-summary-total">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>

            <p className="cart-summary-note">
              Choose a transportation option next. Supported towns show an
              estimated boda-boda price from Kajjansi, Lweza, and you can add
              the exact small town or stage for the boda rider before checkout.
            </p>

            <Link to="/transportation" className="luxury-btn cart-checkout-link">
              Choose transportation
            </Link>

            <Link to="/products" className="luxury-btn cart-summary-link">
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Cart;
