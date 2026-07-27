import { createContext, useContext, useEffect, useState } from "react";

const FavoritesContext = createContext(null);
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

  const toggleFavorite = (product) => {
    setFavoriteItems((currentItems) => {
      const exists = currentItems.some((item) => item.id === product.id);

      if (exists) {
        return currentItems.filter((item) => item.id !== product.id);
      }

      return [product, ...currentItems];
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

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites must be used within a FavoritesProvider.");
  }

  return context;
}
