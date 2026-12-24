import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { fetchDeliveryRates } from "../services/deliveryService";

const DeliveryContext = createContext(null);

export function DeliveryProvider({ children }) {
  const [deliveryZones, setDeliveryZones] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDeliveryRates() {
      try {
        setLoading(true);

        const data = await fetchDeliveryRates();

        setDeliveryZones(data);
        setError(null);
      } catch (err) {
        console.error("Failed to load delivery rates:", err);

        setError(
          err.message || "Failed to load delivery rates"
        );
      } finally {
        setLoading(false);
      }
    }

    loadDeliveryRates();
  }, []);

  const getTownOptions = (zoneKey) => {
    return deliveryZones[zoneKey]?.towns ?? [];
  };

  const getTownSelection = (zoneKey, townName) => {
    return (
      getTownOptions(zoneKey).find(
        (town) => town.name === townName
      ) ?? null
    );
  };

  return (
    <DeliveryContext.Provider
      value={{
        deliveryZones,
        loading,
        error,
        getTownOptions,
        getTownSelection,
      }}
    >
      {children}
    </DeliveryContext.Provider>
  );
}

export function useDelivery() {
  const context = useContext(DeliveryContext);

  if (!context) {
    throw new Error(
      "useDelivery must be used inside DeliveryProvider"
    );
  }

  return context;
}