import { useProducts } from "../context/ProductContext.jsx";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiCheck, FiHome, FiTruck } from "react-icons/fi";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
} from "../data/products.js";
import {
  formatDeliveryRoute,
  transportBaseLocation,
} from "../data/transportOptions.js";
import { useCart } from "../context/useCart.js";
import { sendOrderConfirmation } from "../services/orderEmail.js";
import {
  generateOrderNumber,
  saveOrder,
  updateStoredOrder,
} from "../services/orderStorage.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./Checkout.css";

const paymentOptions = [
  {
    value: "Cash on Delivery",
    label: "Cash on Delivery",
    description:
      "Pay when your order is delivered. Please keep your phone available so the store can confirm your order and delivery details.",
    icon: FiTruck,
  },
  {
    value: "Pay in Store",
    label: "Pay in Store",
    description:
      "Reserve your items online and complete payment when you collect them from the Treasures Shoe World store. Transportation is waived, and we will contact you when your order is ready.",
    icon: FiHome,
  },
];

const buildScheduledDeliveryMessage = (order) => {
  const itemLines = order.items
    .map((item) => {
      const size = item.selectedSize
        ? ` | Size ${formatSizeLabel(item.selectedSize)}`
        : "";
      return `• ${item.name}${size} | Qty ${item.quantity} | ${formatPrice(
        item.price * item.quantity,
      )}`;
    })
    .join("\n");

  return [
    "Hello Treasures Shoe World, I have placed an order and would like to schedule delivery.",
    "",
    `Order: ${order.orderNumber}`,
    `Customer: ${order.customer.fullName}`,
    `Phone: ${order.customer.phone}`,
    `Email: ${order.customer.email}`,
    `Address / Landmark: ${order.customer.address}`,
    "",
    "Items:",
    itemLines,
    "",
    `Subtotal: ${formatPrice(order.subtotal)}`,
    "Transportation: To be confirmed",
    `Current total: ${formatPrice(order.total)}`,
    `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
    "",
    "Please confirm the delivery route, transportation fee, and timing. Thank you.",
  ].join("\n");
};

function Checkout() {
  const { loading, error } = useProducts();
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, cartTotal, clearCart } = useCart();
  const selectedDelivery = location.state?.deliverySelection ?? null;
  const selectedDeliveryFee =
    selectedDelivery && !selectedDelivery.feePending
      ? (selectedDelivery.fee ?? 0)
      : 0;
  const deliveryRoute = formatDeliveryRoute(selectedDelivery);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    country: "Uganda",
    paymentMethod:
      selectedDelivery?.type === "store-pickup"
        ? "Pay in Store"
        : "Cash on Delivery",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const isPayInStore = formData.paymentMethod === "Pay in Store";
  const isStorePickup = selectedDelivery?.type === "store-pickup";
  const isScheduledDelivery = selectedDelivery?.type === "custom-delivery";
  const deliveryFee = isPayInStore ? 0 : selectedDeliveryFee;
  const finalTotal = cartTotal + deliveryFee;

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
    setPaymentError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !selectedDelivery ||
      isSubmitting ||
      loading ||
      error ||
      !cartItems.length
    ) {
      return;
    }

    const expectedPaymentMethod = isStorePickup
      ? "Pay in Store"
      : "Cash on Delivery";

    if (formData.paymentMethod !== expectedPaymentMethod) {
      setPaymentError(
        "Please select the correct payment method for your transportation option.",
      );
      return;
    }

    if (
      !formData.firstName.trim() ||
      !formData.lastName.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim() ||
      (!isStorePickup && (!formData.address.trim() || !formData.country.trim()))
    ) {
      setSubmitError("Please complete all required customer details.");
      return;
    }

    if (!formData.paymentMethod) {
      setPaymentError("Please choose how you would like to pay.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    const createdAt = new Date().toISOString();
    const orderDelivery = isPayInStore
      ? {
          ...selectedDelivery,
          fee: 0,
          feePending: false,
        }
      : selectedDelivery;
    const order = {
      customer: {
        fullName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        country: formData.country.trim(),
      },
      items: cartItems,
      subtotal: cartTotal,
      transportFee: deliveryFee,
      transportationWaived: isPayInStore,
      delivery: orderDelivery,
      deliveryDetail: deliveryRoute,
      finalTotal,
      total: finalTotal,
      paymentLabel: formData.paymentMethod,
      paymentMethod: formData.paymentMethod,
      paymentStatus: "Payment Pending",
      orderNumber: generateOrderNumber(),
      createdAt,
      status: "Order Received",
      statusStep: 0,
      statusHistory: [{ label: "Order Received", date: createdAt }],
      emailStatus: "sending",
    };

    if (isScheduledDelivery) {
      order.whatsappUrl = `https://wa.me/256753743165?text=${encodeURIComponent(
        buildScheduledDeliveryMessage(order),
      )}`;
    }

    try {
      saveOrder(order);
    } catch (error) {
      console.error("Order could not be saved:", error);
      setSubmitError(
        "We couldn’t save your order. Please check your browser storage and try again.",
      );
      setIsSubmitting(false);
      return;
    }

    if (isScheduledDelivery) {
      window.open(order.whatsappUrl, "_blank", "noopener,noreferrer");
    }

    try {
      await sendOrderConfirmation(order);
      order.emailStatus = "sent";
    } catch (error) {
      order.emailStatus = "failed";
      console.error("Order confirmation email failed:", error);
    }

    try {
      updateStoredOrder(order.orderNumber, {
        emailStatus: order.emailStatus,
      });
    } catch (error) {
      console.error("Could not update email status:", error);
    }

    navigate(`/order-confirmation/${order.orderNumber}`, {
      state: { order },
    });

    clearCart();
  };

  if (loading || error) {
    return (
      <section className="checkout-page">
        <div className="checkout-empty">
          <p className="checkout-kicker">Checkout</p>

          <h1>
            {loading ? "Updating your order..." : "Unable to load your order"}
          </h1>

          {error && (
            <button
              type="button"
              className="luxury-btn checkout-empty-link"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          )}
        </div>
      </section>
    );
  }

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
                <p className="checkout-delivery-name">
                  {selectedDelivery.label}
                </p>
                <p className="checkout-delivery-copy">
                  {selectedDelivery.type === "zone-delivery"
                    ? `${deliveryRoute} from ${transportBaseLocation}`
                    : selectedDelivery.description}
                </p>
                <span>{selectedDelivery.eta}</span>
              </div>
              <strong>
                {isPayInStore
                  ? "Waived"
                  : selectedDelivery.feePending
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
            <h2 id="payment-method-heading">Payment Method</h2>
            <p className="checkout-payment-intro">
              {isStorePickup
                ? "Store Pickup uses Pay in Store. Cash on Delivery is unavailable for collection orders."
                : isScheduledDelivery
                  ? "Scheduled Delivery uses Cash on Delivery. Placing the order will open WhatsApp with your order details ready to send."
                  : "Boda Transportation uses Cash on Delivery. Pay in Store is unavailable for delivered orders."}
            </p>

            <div
              className="checkout-payment-grid"
              role="radiogroup"
              aria-required="true"
              aria-labelledby="payment-method-heading"
              aria-describedby={
                paymentError ? "payment-method-error" : undefined
              }
            >
              {paymentOptions.map((option) => {
                const Icon = option.icon;
                const isSelected = formData.paymentMethod === option.value;
                const isDisabled = isStorePickup
                  ? option.value !== "Pay in Store"
                  : option.value !== "Cash on Delivery";

                return (
                  <label
                    key={option.value}
                    className={`checkout-payment-card ${
                      isSelected ? "is-active" : ""
                    } ${isDisabled ? "is-disabled" : ""}`}
                    aria-disabled={isDisabled}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={isSelected}
                      onChange={() => handlePaymentMethodChange(option.value)}
                      disabled={isDisabled}
                    />
                    <span className="checkout-payment-icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <span className="checkout-payment-copy">
                      <strong>{option.label}</strong>
                      <small>{option.description}</small>
                    </span>
                    <span className="checkout-payment-check" aria-hidden="true">
                      {isSelected && <FiCheck />}
                    </span>
                  </label>
                );
              })}
            </div>

            {paymentError && (
              <p
                id="payment-method-error"
                className="checkout-inline-error"
                role="alert"
              >
                {paymentError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="place-order-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Confirming your order…" : "Place order"}
          </button>
          {submitError && (
            <p
              className="checkout-inline-error checkout-submit-error"
              role="alert"
            >
              {submitError}
            </p>
          )}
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
              {isPayInStore
                ? "Waived"
                : selectedDelivery.feePending
                  ? "Contact us"
                  : formatPrice(selectedDelivery.fee ?? 0)}
            </span>
          </div>

          <div className="summary-line total">
            <span>
              {selectedDelivery.feePending && !isPayInStore
                ? "Estimated total"
                : "Total"}
            </span>

            <span>
              {selectedDelivery.feePending && !isPayInStore
                ? `${formatPrice(finalTotal)} + delivery`
                : formatPrice(finalTotal)}
            </span>
          </div>

          <p className="checkout-note">
            {isPayInStore
              ? "Transportation is waived because payment and collection will be completed at the Treasures Shoe World store."
              : selectedDelivery.feePending
                ? `Your final transportation charge will be confirmed after you contact the team to schedule the route from ${transportBaseLocation}.`
                : `No taxes are added at this step. Your total reflects the estimated boda-boda transportation from ${transportBaseLocation}.`}
          </p>
        </aside>
      </div>
    </section>
  );
}

export default Checkout;
