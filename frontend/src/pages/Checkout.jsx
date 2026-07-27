import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
} from "../data/products.js";
import {
  formatDeliveryRoute,
  transportBaseLocation,
} from "../data/transportOptions.js";
import { useCart } from "../context/CartContext.jsx";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./Checkout.css";

const paymentMethodLabels = {
  "mobile-money": "Mobile Money",
  card: "Bank Card",
  "cash-on-delivery": "Cash on Delivery",
};

function Checkout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, cartTotal, clearCart } = useCart();
  const selectedDelivery = location.state?.deliverySelection ?? null;
  const deliveryFee =
    selectedDelivery && !selectedDelivery.feePending
      ? selectedDelivery.fee ?? 0
      : 0;
  const finalTotal = cartTotal + deliveryFee;
  const deliveryRoute = formatDeliveryRoute(selectedDelivery);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    country: "Uganda",
    paymentMethod: "mobile-money",
    paymentPhone: "",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handlePaymentMethodChange = (paymentMethod) => {
    setFormData((previous) => ({
      ...previous,
      paymentMethod,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!selectedDelivery) {
      return;
    }

    navigate("/order-confirmation", {
      state: {
        order: {
          customer: formData,
          items: cartItems,
          subtotal: cartTotal,
          delivery: selectedDelivery,
          total: finalTotal,
          paymentLabel: paymentMethodLabels[formData.paymentMethod],
          orderNumber: `SW-${Date.now()}`,
        },
      },
    });

    clearCart();
  };

  if (!cartItems.length) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <p className="checkout-kicker">Checkout</p>
          <h1>Your cart is empty</h1>
          <p>Add items to your cart before continuing to checkout.</p>
          <Link to="/products" className="luxury-btn checkout-empty-link">
            Explore products
          </Link>
        </div>
      </section>
    );
  }

  if (!selectedDelivery) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <p className="checkout-kicker">Transportation</p>
          <h1>Choose transportation first</h1>
          <p>
            Select one of the transportation options before continuing with your
            checkout details.
          </p>
          <Link to="/transportation" className="luxury-btn checkout-empty-link">
            Choose transportation
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="checkout-page">
      <div className="checkout-header">
        <p className="checkout-kicker">Uganda Checkout</p>
        <h1>Complete your order</h1>
        <p className="checkout-subtext">
          Your boda-boda transportation option from {transportBaseLocation} is
          already selected. Finish the customer details and payment method below
          to place the order.
        </p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section">
            <div className="checkout-section-head">
              <h2>Customer details</h2>
              <Link
                to="/transportation"
                className="checkout-inline-link"
                state={{ deliverySelection: selectedDelivery }}
              >
                Change transportation
              </Link>
            </div>

            <div className="checkout-delivery-card">
              <div>
                <p className="checkout-delivery-name">{selectedDelivery.label}</p>
                <p className="checkout-delivery-copy">
                  {selectedDelivery.type === "zone-delivery"
                    ? `${deliveryRoute} from ${transportBaseLocation}`
                    : selectedDelivery.description}
                </p>
                <span>{selectedDelivery.eta}</span>
              </div>
              <strong>
                {selectedDelivery.feePending
                  ? "Contact us"
                  : formatPrice(selectedDelivery.fee ?? 0)}
              </strong>
            </div>

            <div className="form-grid two-columns">
              <input
                type="text"
                name="firstName"
                placeholder="First name"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last name"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-grid two-columns">
              <input
                type="email"
                name="email"
                placeholder="Email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <input
                type="tel"
                name="phone"
                placeholder="Phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>

            {selectedDelivery.type !== "store-pickup" ? (
              <>
                <div className="form-grid">
                  <input
                    type="text"
                    name="address"
                    placeholder="Address line"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-grid">
                  <input
                    type="text"
                    name="country"
                    placeholder="Country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            ) : (
              <p className="checkout-payment-note">
                Pickup instructions will be shared using the phone number and
                email you provide below.
              </p>
            )}
          </div>

          <div className="checkout-section">
            <h2>Payment method</h2>

            <div className="checkout-payment-grid">
              {Object.entries(paymentMethodLabels).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={`checkout-payment-card ${
                    formData.paymentMethod === value ? "is-active" : ""
                  }`}
                  onClick={() => handlePaymentMethodChange(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            {formData.paymentMethod === "mobile-money" && (
              <div className="form-grid">
                <input
                  type="tel"
                  name="paymentPhone"
                  placeholder="Mobile Money number"
                  value={formData.paymentPhone}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            {formData.paymentMethod === "card" && (
              <>
                <div className="form-grid two-columns">
                  <input
                    type="text"
                    name="cardName"
                    placeholder="Name on card"
                    value={formData.cardName}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="text"
                    name="cardNumber"
                    placeholder="Card number"
                    value={formData.cardNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-grid two-columns">
                  <input
                    type="text"
                    name="expiry"
                    placeholder="MM/YY"
                    value={formData.expiry}
                    onChange={handleChange}
                    required
                  />
                  <input
                    type="text"
                    name="cvv"
                    placeholder="CVV"
                    value={formData.cvv}
                    onChange={handleChange}
                    required
                  />
                </div>
              </>
            )}

            {formData.paymentMethod === "cash-on-delivery" && (
              <p className="checkout-payment-note">
                Pay when your order arrives. Our team may contact you to confirm
                your transportation arrangement before dispatch.
              </p>
            )}
          </div>

          <button type="submit" className="place-order-btn">
            Place order
          </button>
        </form>

        <aside className="checkout-summary">
          <h3>Order summary</h3>

          <div className="checkout-items">
            {cartItems.map((item) => (
              <article className="checkout-item" key={item.itemKey}>
                <img
                  src={item.image}
                  alt={item.name}
                  onError={handleImageError}
                />
                <div>
                  <h4>{item.name}</h4>
                  <p>{categoryLabelMap[item.category] || item.category}</p>
                  {item.selectedSize && (
                    <span>Size {formatSizeLabel(item.selectedSize)}</span>
                  )}
                  <span>Qty: {item.quantity}</span>
                </div>
                <strong>{formatPrice(item.price * item.quantity)}</strong>
              </article>
            ))}
          </div>

          <div className="summary-line">
            <span>Subtotal</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>

            <div className="summary-line">
            <span>Transportation</span>
            <span>
              {selectedDelivery.feePending
                ? "Contact us"
                : formatPrice(selectedDelivery.fee ?? 0)}
            </span>
          </div>

          <div className="summary-line total">
            <span>Total</span>
            <span>{formatPrice(finalTotal)}</span>
          </div>

          <p className="checkout-note">
            {selectedDelivery.feePending
              ? `Your final transportation charge will be confirmed after you contact the team to schedule the route from ${transportBaseLocation}.`
              : `No taxes are added at this step. Your total reflects the estimated boda-boda transportation from ${transportBaseLocation}.`}
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
