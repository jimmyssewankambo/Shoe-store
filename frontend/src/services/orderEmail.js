import emailjs from "@emailjs/browser";
import { formatPrice, formatSizeLabel } from "../data/products.js";
import { formatDeliveryRoute } from "../data/transportOptions.js";

const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_ORDER_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

export const emailIsConfigured = Boolean(serviceId && templateId && publicKey);

export async function sendOrderConfirmation(order) {
  if (!emailIsConfigured) {
    throw new Error("EmailJS is not configured.");
  }

  const items = order.items
    .map((item) => {
      const size = item.selectedSize
        ? `, Size ${formatSizeLabel(item.selectedSize)}`
        : "";
      return `${item.name}${size}, Qty ${item.quantity} — ${formatPrice(
        item.price * item.quantity
      )}`;
    })
    .join("\n");

 const trackingUrl = `${window.location.origin}/track-order?order=${encodeURIComponent(order.orderNumber)}`;
  return emailjs.send(
    serviceId,
    templateId,
    {
      to_email: order.customer.email,
      to_name: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
      order_number: order.orderNumber,
      order_date: new Date(order.createdAt).toLocaleString("en-UG", {
        dateStyle: "long",
        timeStyle: "short",
      }),
      items,
      subtotal: formatPrice(order.subtotal),
      delivery_fee: order.transportationWaived
        ? "Waived — Pay in Store"
        : order.delivery.feePending
          ? "To be confirmed"
          : formatPrice(order.delivery.fee ?? 0),
     total:
  order.delivery.feePending && !order.transportationWaived
    ? `${formatPrice(order.total)} + delivery`
    : formatPrice(order.total),
      payment_method: order.paymentMethod,
      payment_status: order.paymentStatus,
      order_status: order.status,
      delivery_method: order.delivery.label,
      delivery_detail: formatDeliveryRoute(order.delivery),
      customer_phone: order.customer.phone,
      customer_address: order.customer.address || "Store pickup",
      tracking_url: trackingUrl,
      business_name: "Treasures Shoe World",
      business_phone: "+256 753 743 165",
      business_whatsapp: "https://wa.me/256753743165",
      business_location: "Lweza, Kajjansi, Uganda",
    },
    { publicKey }
  );
}
