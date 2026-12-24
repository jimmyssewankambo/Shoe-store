import { useDelivery } from "../context/DeliveryContext.jsx";
import { useProducts } from "../context/ProductContext.jsx";
import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  categoryLabelMap,
  formatPrice,
  formatSizeLabel,
} from "../data/products.js";
import {
  defaultDeliveryMethod,
  deliveryMethods,
  formatDeliveryRoute,
  getDeliveryMethodById,
  transportBaseLocation,
} from "../data/transportOptions.js";
import { useCart } from "../context/useCart.js";
import chillImage from "./ShoePhotos/Chill.jpg";
import "./Transportation.css";

function Transportation() {
  const {
    loading: productsLoading,
    error: productsError,
  } = useProducts();

  const {
    deliveryZones,
    getTownSelection,
    loading: deliveryLoading,
    error: deliveryError,
  } = useDelivery();

  const loading = productsLoading || deliveryLoading;
  const error = productsError || deliveryError;
  const location = useLocation();
  const navigate = useNavigate();
  const { cartCount, cartItems, cartTotal } = useCart();
  const savedSelection = location.state?.deliverySelection;

  const [selectedMethodId, setSelectedMethodId] = useState(
    savedSelection?.type ?? defaultDeliveryMethod.id,
  );
  const [selectedZoneKey, setSelectedZoneKey] = useState(
    savedSelection?.zoneKey ?? "",
  );
  const [selectedTown, setSelectedTown] = useState(savedSelection?.town ?? "");
  const [selectedSmallTown, setSelectedSmallTown] = useState(
    savedSelection?.smallTown ?? "",
  );
  const routeOptionsRef = useRef(null);

  const selectedMethod = getDeliveryMethodById(selectedMethodId);
  const selectedZone = deliveryZones[selectedZoneKey];
  const selectedTownOption = getTownSelection(selectedZoneKey, selectedTown);
  const normalizedSmallTown = selectedSmallTown.trim();
  const selectedRoute =
    selectedMethod.id === "zone-delivery"
      ? formatDeliveryRoute({
          type: selectedMethod.id,
          zone: selectedZone?.label ?? "",
          town: selectedTown,
          smallTown: normalizedSmallTown,
        })
      : selectedMethod.description;
  const deliveryFee =
    selectedMethod.id === "zone-delivery"
      ? (selectedTownOption?.fee ?? 0)
      : (selectedMethod.fee ?? 0);
  const finalTotal = cartTotal + deliveryFee;
  const feePending = selectedMethod.feePending === true;
  const canContinue =
    selectedMethod.id !== "zone-delivery" ||
    (Boolean(selectedTownOption) && Boolean(normalizedSmallTown));

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = chillImage;
  };

  const handleMethodChange = (methodId) => {
    setSelectedMethodId(methodId);

    if (methodId === "zone-delivery") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          routeOptionsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        });
      });
    }

    if (methodId !== "zone-delivery") {
      setSelectedZoneKey("");
      setSelectedTown("");
      setSelectedSmallTown("");
    }
  };

  const handleZoneChange = (event) => {
    setSelectedZoneKey(event.target.value);
    setSelectedTown("");
    setSelectedSmallTown("");
  };

  const handleTownChange = (event) => {
    setSelectedTown(event.target.value);
    setSelectedSmallTown("");
  };

  const buildDeliverySelection = () => ({
    type: selectedMethod.id,
    label: selectedMethod.name,
    zoneKey: selectedMethod.id === "zone-delivery" ? selectedZoneKey : "",
    zone:
      selectedMethod.id === "zone-delivery" ? (selectedZone?.label ?? "") : "",
    town: selectedMethod.id === "zone-delivery" ? selectedTown : "",
    smallTown: selectedMethod.id === "zone-delivery" ? normalizedSmallTown : "",
    fee: deliveryFee,
    feePending,
    eta: selectedMethod.eta,
    description:
      selectedMethod.id === "zone-delivery"
        ? `Estimated boda-boda transportation from ${transportBaseLocation} to ${selectedRoute}.`
        : selectedMethod.description,
  });

  if (loading || error) {
    return (
      <section className="transport-page">
        <div className="transport-shell">
          <div className="transport-empty">
            <p className="transport-label">Transportation</p>

            <h1>
              {loading ? "Updating your order..." : "Unable to load your order"}
            </h1>

            {error && (
              <button
                type="button"
                className="luxury-btn transport-empty-link"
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
      <section className="transport-page">
        <div className="transport-shell">
          <div className="transport-empty">
            <p className="transport-label">Transportation</p>
            <h1>Your cart is empty</h1>
            <p>
              Add a few pairs to your cart first, then choose the transportation
              option that works for your order.
            </p>
            <Link to="/products" className="luxury-btn transport-empty-link">
              Explore products
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="transport-page">
      <div className="transport-shell">
        <div className="transport-header">
          <div>
            <p className="transport-label">Transportation</p>
            <h1>Choose your transportation option</h1>
            <p className="transport-copy">
              Pick one of the three transportation paths below. Supported towns
              show an estimated boda-boda price from {transportBaseLocation},
              then you can add the exact small town, stage, or landmark your
              boda rider should reach.
            </p>
          </div>

          <Link to="/cart" className="transport-back">
            Back to cart
          </Link>
        </div>

        <div className="transport-layout">
          <div className="transport-panel">
            <div className="transport-option-list">
              {deliveryMethods.map((method) => {
                const active = method.id === selectedMethod.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    className={`transport-option ${active ? "is-active" : ""}`}
                    onClick={() => handleMethodChange(method.id)}
                  >
                    <div className="transport-option-top">
                      <div>
                        <p className="transport-option-name">{method.name}</p>
                        <p className="transport-option-eta">{method.eta}</p>
                      </div>
                      <strong>
                        {method.id === "zone-delivery"
                          ? selectedTownOption
                            ? formatPrice(selectedTownOption.fee)
                            : "Choose route"
                          : method.feePending
                            ? "Contact us"
                            : formatPrice(method.fee)}
                      </strong>
                    </div>

                    <p className="transport-option-description">
                      {method.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedMethod.id === "zone-delivery" && (
              <div className="transport-detail-card" ref={routeOptionsRef}>
                <p className="transport-section-label">
                  Supported zone delivery
                </p>
                <div className="transport-select-grid">
                  <div className="transport-field">
                    <label htmlFor="transport-zone">Division / Zone</label>
                    <select
                      id="transport-zone"
                      value={selectedZoneKey}
                      onChange={handleZoneChange}
                    >
                      <option value="">Select zone</option>
                      {Object.entries(deliveryZones).map(([zoneKey, zone]) => (
                        <option key={zoneKey} value={zoneKey}>
                          {zone.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="transport-field">
                    <label htmlFor="transport-town">Town / Area</label>
                    <select
                      id="transport-town"
                      value={selectedTown}
                      onChange={handleTownChange}
                      disabled={!selectedZoneKey}
                    >
                      <option value="">Select town</option>
                      {(selectedZone?.towns ?? []).map((town) => (
                        <option key={town.name} value={town.name}>
                          {town.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="transport-field">
                  <label htmlFor="transport-small-town">
                    Small town / Stage / Landmark
                  </label>
                  <input
                    id="transport-small-town"
                    type="text"
                    value={selectedSmallTown}
                    onChange={(event) =>
                      setSelectedSmallTown(event.target.value)
                    }
                    placeholder="Example: Kiwafu Stage or Freedom City side"
                    disabled={!selectedTownOption}
                  />
                </div>

                <p className="transport-detail-copy">
                  {selectedTownOption && normalizedSmallTown
                    ? `${selectedRoute} boda-boda transportation from ${transportBaseLocation} is estimated at ${formatPrice(
                        selectedTownOption.fee,
                      )}.`
                    : selectedTownOption
                      ? `Add the exact small town, stage, or landmark in ${selectedTownOption.name} so the boda rider knows the final stop.`
                      : `Choose a zone and town to calculate your boda-boda price from ${transportBaseLocation}.`}
                </p>
              </div>
            )}

            {selectedMethod.id === "custom-delivery" && (
              <div className="transport-detail-card">
                <p className="transport-section-label">
                  Outside our listed towns or smaller areas?
                </p>
                <p className="transport-detail-copy">
                  If your area is not in the supported town list, choose this
                  option and contact us after checkout so we can schedule
                  boda-boda or special transportation from{" "}
                  {transportBaseLocation}
                  and confirm the route price.
                </p>
              </div>
            )}

            {selectedMethod.id === "store-pickup" && (
              <div className="transport-detail-card">
                <p className="transport-section-label">Pickup option</p>
                <p className="transport-detail-copy">
                  Your order will be prepared for collection from our{" "}
                  {transportBaseLocation} store. We will share pickup
                  instructions after your order is confirmed.
                </p>
              </div>
            )}

            <div className="transport-items">
              <p className="transport-section-label">
                {cartCount} item{cartCount !== 1 ? "s" : ""} in this order
              </p>
              {cartItems.map((item) => (
                <article key={item.itemKey} className="transport-item">
                  <div className="transport-item-image-wrap">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="transport-item-image"
                      onError={handleImageError}
                    />
                  </div>

                  <div className="transport-item-content">
                    <p className="transport-item-category">
                      {categoryLabelMap[item.category] || item.category}
                    </p>
                    <h2>{item.name}</h2>
                    {item.selectedSize && (
                      <p className="transport-item-size">
                        Size {formatSizeLabel(item.selectedSize)}
                      </p>
                    )}
                    <p className="transport-item-meta">Qty: {item.quantity}</p>
                  </div>

                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </article>
              ))}
            </div>
          </div>

          <aside className="transport-summary">
            <p className="transport-section-label">Summary</p>
            <div className="transport-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="transport-summary-row">
              <span>Transportation</span>
              <span>
                {feePending
                  ? "Contact us"
                  : selectedMethod.id === "zone-delivery" && !selectedTownOption
                    ? "Choose town"
                    : formatPrice(deliveryFee)}
              </span>
            </div>

            <div className="transport-summary-row transport-summary-total">
              <span>{feePending ? "Estimated total" : "Total"}</span>

              <span>
                {feePending
                  ? `${formatPrice(cartTotal)} + delivery`
                  : selectedMethod.id === "zone-delivery" && !selectedTownOption
                    ? "Choose town"
                    : formatPrice(finalTotal)}
              </span>
            </div>

            <div className="transport-summary-card">
              <p className="transport-summary-card-label">Selected option</p>
              <h2>{selectedMethod.name}</h2>
              <p>
                {selectedMethod.id === "zone-delivery"
                  ? canContinue
                    ? selectedRoute
                    : "Select a zone, town, and small town to complete this option."
                  : selectedMethod.description}
              </p>
              <span>{selectedMethod.eta}</span>
            </div>

            <button
              type="button"
              className="luxury-btn transport-continue-btn"
              disabled={!canContinue}
              onClick={() =>
                navigate("/checkout", {
                  state: { deliverySelection: buildDeliverySelection() },
                })
              }
            >
              Continue to checkout
            </button>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default Transportation;
