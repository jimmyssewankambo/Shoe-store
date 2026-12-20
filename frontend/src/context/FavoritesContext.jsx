import { useProducts } from "./ProductContext.jsx";
import { useEffect, useState } from "react";
import { FavoritesContext } from "./FavoritesContextObject.js";

const STORAGE_KEY = "treasures-favorites";

const normalizeFavorites = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  const seenIds = new Set();

  return items.filter((item) => {
    if (!item || typeof item !== "object" || !item.id || seenIds.has(item.id)) {
      return false;
    }

    seenIds.add(item.id);
    return true;
  });
};

export function FavoritesProvider({ children }) {
  const { products, loading, error } = useProducts();
  const [favoriteItems, setFavoriteItems] = useState(() => {
    if (typeof window === "undefined") {
      return [];
    }

    try {
      const storedFavorites = window.localStorage.getItem(STORAGE_KEY);
      if (!storedFavorites) {
        return [];
      }

      return normalizeFavorites(JSON.parse(storedFavorites));
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteItems));
    }
  }, [favoriteItems]);

useEffect(() => {
  if (loading || error) return;

  setFavoriteItems((currentItems) =>
    currentItems.flatMap((item) => {
      const currentProduct = products.find(
        (product) => product.id === item.id
      );

      return currentProduct ? [currentProduct] : [];
    })
  );
}, [products, loading, error]);



const toggleFavorite = (product) => {
  setFavoriteItems((currentItems) => {
    const exists = currentItems.some(
      (item) => item.id === product.id
    );

    if (exists) {
      return currentItems.filter(
        (item) => item.id !== product.id
      );
    }

    if (loading || error) return currentItems;

    const currentProduct = products.find(
      (item) => item.id === product.id
    );

    if (!currentProduct) return currentItems;

    return [currentProduct, ...currentItems];
  });
};

  const isFavorite = (productId) =>
    favoriteItems.some((item) => item.id === productId);

  const clearFavorites = () => {
    setFavoriteItems([]);
  };

  return (
    <FavoritesContext.Provider
      value={{
        clearFavorites,
        favoriteItems,
        favoritesCount: favoriteItems.length,
        isFavorite,
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}
