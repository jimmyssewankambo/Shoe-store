export const transportBaseLocation = "Kajjansi, Lweza";

export const deliveryMethods = [
  {
    id: "zone-delivery",
    name: "Boda Transportation",
    eta: "Same day or next day in supported areas",
    description:
      `Choose a supported zone and town, then add the exact small town or landmark for boda-boda transportation from ${transportBaseLocation}.`,
    fee: null,
    feePending: false,
  },
  {
    id: "custom-delivery",
    name: "Schedule Delivery",
    eta: "Confirmed after contact",
    description:
      `Outside the listed towns or smaller areas? Contact us and we will schedule boda-boda or special transportation from ${transportBaseLocation}.`,
    fee: 0,
    feePending: true,
  },
  {
    id: "store-pickup",
    name: "Store Pickup",
    eta: "Ready within 24 hours",
    description:
      `Pick up your order directly from our ${transportBaseLocation} store at no extra transportation cost.`,
    fee: 0,
    feePending: false,
  },
];

export const deliveryZones = {
  central: {
    label: "Central Kampala",
    towns: [
      { name: "Nakasero", fee: 13000 },
      { name: "Kololo", fee: 14000 },
      { name: "Kampala Road", fee: 13000 },
      { name: "Old Kampala", fee: 12000 },
      { name: "Bugolobi", fee: 14000 },
    ],
  },
  nakawa: {
    label: "Nakawa",
    towns: [
      { name: "Ntinda", fee: 15000 },
      { name: "Naguru", fee: 14000 },
      { name: "Kyambogo", fee: 16000 },
      { name: "Banda", fee: 15000 },
      { name: "Kireka", fee: 17000 },
      { name: "Naalya", fee: 17000 },
    ],
  },
  makindye: {
    label: "Makindye",
    towns: [
      { name: "Kabalagala", fee: 10000 },
      { name: "Muyenga", fee: 9000 },
      { name: "Ggaba", fee: 6000 },
      { name: "Munyonyo", fee: 5000 },
      { name: "Buziga", fee: 7000 },
      { name: "Nsambya", fee: 10000 },
    ],
  },
  wakiso: {
    label: "Wakiso",
    towns: [
      { name: "Lweza", fee: 3000 },
      { name: "Kajjansi", fee: 3000 },
      { name: "Bwebajja", fee: 5000 },
      { name: "Lubowa", fee: 6000 },
      { name: "Zzana", fee: 7000 },
      { name: "Seguku", fee: 8000 },
      { name: "Ndejje", fee: 10000 },
      { name: "Buloba", fee: 15000 },
    ],
  },
  entebbe: {
    label: "Entebbe",
    towns: [
      { name: "Entebbe Town", fee: 12000 },
      { name: "Kitoro", fee: 11000 },
      { name: "Katabi", fee: 7000 },
      { name: "Abaita Ababiri", fee: 9000 },
      { name: "Nkumba", fee: 5000 },
    ],
  },
};

export const defaultDeliveryMethod = deliveryMethods[0];

export const getDeliveryMethodById = (methodId) =>
  deliveryMethods.find((method) => method.id === methodId) ??
  defaultDeliveryMethod;

export const getTownOptions = (zoneKey) => deliveryZones[zoneKey]?.towns ?? [];

export const getTownSelection = (zoneKey, townName) =>
  getTownOptions(zoneKey).find((town) => town.name === townName) ?? null;

export const formatDeliveryRoute = (delivery) => {
  if (!delivery || delivery.type !== "zone-delivery") {
    return delivery?.description || "Details confirmed after checkout";
  }

  return [delivery.smallTown, delivery.town, delivery.zone]
    .filter(Boolean)
    .join(", ");
};
