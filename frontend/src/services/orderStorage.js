const ORDERS_KEY = "treasures-orders";

const readOrders = () => {
  if (typeof window === "undefined") return [];

  try {
    const orders = JSON.parse(window.localStorage.getItem(ORDERS_KEY) ?? "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
};

const writeOrders = (orders) => {
  window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

export const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const randomPart = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID().replaceAll("-", "").slice(0, 5)
    : Math.random().toString(36).slice(2, 7);
  return `TSW-${year}-${randomPart.toUpperCase()}`;
};

export const saveOrder = (order) => {
  const orders = readOrders();
  writeOrders([order, ...orders.filter((item) => item.orderNumber !== order.orderNumber)]);
  window.localStorage.setItem("treasures-latest-order", order.orderNumber);
  return order;
};

export const updateStoredOrder = (orderNumber, updates) => {
  const orders = readOrders();
  const nextOrders = orders.map((order) =>
    order.orderNumber === orderNumber ? { ...order, ...updates } : order
  );
  writeOrders(nextOrders);
  return nextOrders.find((order) => order.orderNumber === orderNumber) ?? null;
};

export const getOrder = (orderNumber) =>
  readOrders().find(
    (order) => order.orderNumber.toLowerCase() === orderNumber.trim().toLowerCase()
  ) ?? null;

export const getLatestOrder = () => {
  if (typeof window === "undefined") return null;
  const orderNumber = window.localStorage.getItem("treasures-latest-order");
  return orderNumber ? getOrder(orderNumber) : null;
};

export const findOrderForCustomer = (orderNumber, contact) => {
  const order = getOrder(orderNumber);
  if (!order) return null;
  const normalizedContact = contact.trim().toLowerCase();
  const normalizedPhone = contact.replace(/\D/g, "");
  const orderPhone = order.customer.phone.replace(/\D/g, "");
  const matchesEmail = order.customer.email.toLowerCase() === normalizedContact;
  const matchesPhone = normalizedPhone.length >= 7 && orderPhone === normalizedPhone;
  return matchesEmail || matchesPhone ? order : null;
};
