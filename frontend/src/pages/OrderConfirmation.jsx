import { Link, useLocation, useParams } from "react-router-dom";
import {
  FiCheckCircle,
  FiMessageCircle,
  FiPhone,
  FiPrinter,
} from "react-icons/fi";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
} from "../data/products.js";
import {
  formatDeliveryRoute,
  transportBaseLocation,
} from "../data/transportOptions.js";
import { getLatestOrder, getOrder } from "../services/orderStorage.js";
import "./OrderConfirmation.css";

function OrderConfirmation() {
  const location = useLocation();
  const { orderNumber } = useParams();
  const order =
    location.state?.order ??
    (orderNumber ? getOrder(orderNumber) : getLatestOrder());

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
  const paymentMethod = order.paymentMethod ?? order.paymentLabel;
  const paymentStatus = order.paymentStatus ?? "Payment Pending";
  const paymentMessage =
    paymentMethod === "Pay in Store"
      ? "Payment will be completed when you collect your order from the store. We will contact you when it is ready."
      : "Payment will be collected when your order is delivered.";
  const collectionOrAddress =
    paymentMethod === "Pay in Store" || delivery.type === "store-pickup"
      ? "Treasures Shoe World, Lweza, Kajjansi"
      : order.customer.address || deliveryDetail;

  return (
    <section className="confirmation-page">
      <div className="confirmation-card">
        <div className="confirmation-receipt-head">
          <div>
            <span>Treasures Shoe World</span>
            <small>Order confirmation</small>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="confirmation-print"
          >
            <FiPrinter aria-hidden="true" /> Print receipt
          </button>
        </div>

        <div className="confirmation-success-mark">
          <FiCheckCircle aria-hidden="true" />
        </div>
        <p className="confirmation-kicker">Order Received</p>
        <h1>Thank you, {order.customer.firstName}!</h1>
        <p className="confirmation-text">
          We have received your order and will contact you as it moves forward.
          Keep your order number nearby for any questions or tracking.
        </p>

        <p
          className={`confirmation-email-status ${
            order.emailStatus === "sent" ? "is-sent" : "is-pending"
          }`}
        >
          {order.emailStatus === "sent"
            ? `A confirmation email was sent to ${order.customer.email}.`
            : `Your order is saved, but the confirmation email could not be delivered to ${order.customer.email}. Keep your order number or use the tracking page.`}
        </p>

        <div className="confirmation-order-meta">
          <div>
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>
          <div>
            <span>Customer Email</span>
            <strong>{order.customer.email}</strong>
          </div>
          <div>
            <span>Customer</span>
            <strong>
              {order.customer.fullName ||
                `${order.customer.firstName} ${order.customer.lastName}`}
            </strong>
          </div>
          <div>
            <span>Phone</span>
            <strong>{order.customer.phone}</strong>
          </div>
          <div>
            <span>Payment Method</span>
            <strong>{paymentMethod}</strong>
          </div>
          <div>
            <span>Payment Status</span>
            <strong>{paymentStatus}</strong>
          </div>
          <div>
            <span>Order Status</span>
            <strong>{order.status}</strong>
          </div>
        </div>

        <div className="confirmation-payment-message">
          <strong>{paymentMethod}</strong>
          <p>{paymentMessage}</p>
        </div>

        <div className="confirmation-shipping-card">
          <div>
            <span>Transportation</span>
            <strong>{delivery.label}</strong>
          </div>
          <div>
            <span>Delivery / Collection Detail</span>
            <strong>{collectionOrAddress}</strong>
          </div>
          <div>
            <span>Timing</span>
            <strong>{delivery.eta || "To be confirmed"}</strong>
          </div>
        </div>

        <div className="confirmation-section-heading">
          <span>Order summary</span>
          <small>
            {new Date(order.createdAt).toLocaleString("en-UG", {
              dateStyle: "long",
              timeStyle: "short",
            })}
          </small>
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
              {order.transportationWaived
                ? "Waived"
                : delivery.feePending
                  ? "Contact us"
                  : formatPrice(delivery.fee ?? 0)}
            </span>
          </div>

          <div className="confirmation-total-final">
            <span>
              {delivery.feePending && !order.transportationWaived
                ? "Estimated total"
                : "Total"}
            </span>
            <span>
              {delivery.feePending && !order.transportationWaived
                ? `${formatPrice(order.total)} + delivery`
                : formatPrice(order.total)}
            </span>
          </div>
        </div>

        <p className="confirmation-text confirmation-delivery-note">
          {order.transportationWaived
            ? "Your transportation fee has been waived because you selected Pay in Store. Your items will be reserved for collection at Treasures Shoe World in Lweza, Kajjansi."
            : delivery.type === "store-pickup"
              ? `Your order will be prepared for collection at our ${transportBaseLocation} store.`
              : delivery.feePending
                ? `Because your area is outside the listed towns, our team will contact you to schedule transportation from ${transportBaseLocation} and confirm the final route charge.`
                : `Your order is confirmed with the estimated boda-boda transportation shown above from ${transportBaseLocation}.`}
        </p>

        <div className="confirmation-actions">
          {delivery.type === "custom-delivery" && order.whatsappUrl && (
            <a
              href={order.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="confirmation-btn confirmation-whatsapp-btn"
            >
              <FiMessageCircle aria-hidden="true" /> Schedule on WhatsApp
            </a>
          )}
          <Link
            to={`/track-order?order=${encodeURIComponent(order.orderNumber)}`}
            className="confirmation-btn"
          >
            Track this order
          </Link>
          <Link to="/products" className="confirmation-btn">
            Continue shopping
          </Link>
          <Link to="/favorites" className="confirmation-btn secondary">
            View favorites
          </Link>
        </div>

        <aside className="confirmation-help">
          <div>
            <p>Need help with your order?</p>
            <span>
              Have your order number ready and talk directly with our team.
            </span>
          </div>
          <a href="https://wa.me/256753743165" target="_blank" rel="noreferrer">
            <FiMessageCircle aria-hidden="true" /> WhatsApp
          </a>
          <a href="tel:+256753743165">
            <FiPhone aria-hidden="true" /> +256 753 743 165
          </a>
        </aside>
      </div>
    </section>
  );
}

export default OrderConfirmation;
