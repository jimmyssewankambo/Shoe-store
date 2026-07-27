import { Link, useLocation } from "react-router-dom";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
} from "../data/products.js";
import {
  formatDeliveryRoute,
  transportBaseLocation,
} from "../data/transportOptions.js";
import "./OrderConfirmation.css";

function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <section className="confirmation-page">
        <div className="confirmation-card">
          <p className="confirmation-kicker">Order</p>
          <h1>No recent order found</h1>
          <p className="confirmation-text">
            Please return to the shop to continue browsing.
          </p>
          <Link to="/products" className="confirmation-btn">
            Back to shop
          </Link>
        </div>
      </section>
    );
  }

  const delivery = order.delivery ?? {
    type: "",
    label: "Transportation",
    zone: "",
    town: "",
    smallTown: "",
    fee: 0,
    feePending: false,
    description: "",
    eta: "",
  };

  const deliveryDetail = formatDeliveryRoute(delivery);

  return (
    <section className="confirmation-page">
      <div className="confirmation-card">
        <p className="confirmation-kicker">Order Confirmed</p>
        <h1>Thank you for your purchase</h1>
        <p className="confirmation-text">
          Your order has been placed successfully. We will now prepare it using
          the transportation option you selected from {transportBaseLocation}.
        </p>

        <div className="confirmation-order-meta">
          <div>
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>
          <div>
            <span>Payment</span>
            <strong>{order.paymentLabel}</strong>
          </div>
          <div>
            <span>Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
        </div>

        <div className="confirmation-shipping-card">
          <div>
            <span>Transportation</span>
            <strong>{delivery.label}</strong>
          </div>
          <div>
            <span>Route / Detail</span>
            <strong>{deliveryDetail}</strong>
          </div>
          <div>
            <span>Timing</span>
            <strong>{delivery.eta || "To be confirmed"}</strong>
          </div>
        </div>

        <div className="confirmation-items">
          {order.items.map((item) => (
            <div className="confirmation-item" key={item.itemKey ?? item.id}>
              <img src={item.image} alt={item.name} />
              <div>
                <h3>{item.name}</h3>
                <p>{categoryLabelMap[item.category] || item.category}</p>
                {item.selectedSize && (
                  <span>Size {formatSizeLabel(item.selectedSize)}</span>
                )}
                <span>Quantity: {item.quantity}</span>
              </div>
              <strong>{formatPrice(item.price * item.quantity)}</strong>
            </div>
          ))}
        </div>

        <div className="confirmation-totals">
          <div>
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div>
            <span>Transportation</span>
            <span>
              {delivery.feePending ? "Contact us" : formatPrice(delivery.fee ?? 0)}
            </span>
          </div>
          <div className="confirmation-total-final">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>

        <p className="confirmation-text confirmation-delivery-note">
          {delivery.feePending
            ? `Because your area is outside the listed towns, our team will contact you to schedule transportation from ${transportBaseLocation} and confirm the final route charge.`
            : `Your order is confirmed with the estimated boda-boda transportation shown above from ${transportBaseLocation}.`}
        </p>

        <div className="confirmation-actions">
          <Link to="/products" className="confirmation-btn">
            Continue shopping
          </Link>
          <Link to="/favorites" className="confirmation-btn secondary">
            View favorites
          </Link>
        </div>
      </div>
    </section>
  );
}

export default OrderConfirmation;
