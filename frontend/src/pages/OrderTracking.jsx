import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FiCheck, FiPackage } from "react-icons/fi";
import { formatPrice } from "../data/products.js";
import { formatDeliveryRoute } from "../data/transportOptions.js";
import { findOrderForCustomer } from "../services/orderStorage.js";
import "./OrderTracking.css";

function OrderTracking() {
  const [searchParams] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    () => searchParams.get("order") ?? ""
  );
  const [contact, setContact] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  const handleLookup = (event) => {
    event.preventDefault();
    const match = findOrderForCustomer(orderNumber, contact);
    setOrder(match);
    setError(
      match
        ? ""
        : "We couldn’t match that order number with the email or phone provided. Check both and try again."
    );
  };

  return (
    <main className="tracking-page">
      <header className="tracking-header">
        <p className="tracking-kicker">Order tracking</p>
        <h1>Where is my order?</h1>
        <p>Enter your order number with either the email address or phone number used at checkout.</p>
      </header>

      <section className="tracking-shell">
        <form className="tracking-form" onSubmit={handleLookup}>
          <label>
            <span>Order number</span>
            <input
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              placeholder="TSW-2026-ABCDE"
              required
            />
          </label>
          <label>
            <span>Email address or phone number</span>
            <input
              type="text"
              value={contact}
              onChange={(event) => setContact(event.target.value)}
              placeholder="you@example.com or +256…"
              required
            />
          </label>
          <button type="submit">Find my order</button>
          {error && <p className="tracking-error" role="alert">{error}</p>}
        </form>

        {order ? (
          <div className="tracking-result">
            <div className="tracking-result-head">
              <div>
                <p>Order {order.orderNumber}</p>
                <h2>{order.status}</h2>
              </div>
              <FiPackage aria-hidden="true" />
            </div>

            <ol className="tracking-timeline">
              {[
                "Order Received",
                "Confirmed",
                "Preparing",
                order.paymentMethod === "Pay in Store" ? "Ready for Pickup" : "Out for Delivery",
                order.paymentMethod === "Pay in Store" ? "Collected" : "Delivered",
              ].map((step, index) => (
                <li
                  key={step}
                  className={`${index <= (order.statusStep ?? 0) ? "is-complete" : ""} ${index === (order.statusStep ?? 0) ? "is-current" : ""}`}
                >
                  <span>{index <= (order.statusStep ?? 0) ? <FiCheck /> : index + 1}</span>
                  <div>
                    <strong>{step}</strong>
                    {index === 0 && (
                      <small>{new Date(order.createdAt).toLocaleString("en-UG", { dateStyle: "medium", timeStyle: "short" })}</small>
                    )}
                  </div>
                </li>
              ))}
            </ol>

            <div className="tracking-summary">
              <div><span>Customer</span><strong>{order.customer.firstName} {order.customer.lastName}</strong></div>
              <div><span>Delivery</span><strong>{formatDeliveryRoute(order.delivery)}</strong></div>
              <div><span>Items</span><strong>{order.items.reduce((total, item) => total + item.quantity, 0)}</strong></div>
              <div><span>Total</span><strong>{formatPrice(order.total)}</strong></div>
            </div>

            <p className="tracking-help">
              Need an update? Message us on <a href="https://wa.me/256753743165" target="_blank" rel="noreferrer">WhatsApp</a> and include your order number.
            </p>
          </div>
        ) : (
          <div className="tracking-empty">
            <FiPackage aria-hidden="true" />
            <h2>Your order update will appear here.</h2>
            <p>Order details are private, so we also ask for the matching checkout email or phone number.</p>
            <Link to="/products">Return to the shop</Link>
          </div>
        )}
      </section>
    </main>
  );
}

export default OrderTracking;
