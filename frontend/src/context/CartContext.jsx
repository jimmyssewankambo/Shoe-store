import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "treasures-cart";
const getDefaultSize = (product) => product.sizes?.[0] ?? null;
const createItemKey = (productId, selectedSize) =>
  selectedSize ? `${productId}-${selectedSize}` : `${productId}`;

const normalizeCartItems = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .filter((item) => item && typeof item === "object" && item.id)
    .map((item) => {
      const selectedSize =
        item.selectedSize ?? item.size ?? item.sizes?.[0] ?? null;
      const quantity =
        Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 1;

      return {
        ...item,
        itemKey: item.itemKey ?? createItemKey(item.id, selectedSize),
        quantity,
        selectedSize,
      };
    });
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    if (typeof window === "undefined") {
      return [];
    }

    try {
      const storedCart = window.localStorage.getItem(STORAGE_KEY);
      if (!storedCart) {
        return [];
      }

      const parsedCart = JSON.parse(storedCart);
      return normalizeCartItems(parsedCart);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems]);

  const addToCart = (product, options = {}) => {
    const selectedSize = options.selectedSize ?? getDefaultSize(product);
    const quantityToAdd =
      Number.isFinite(options.quantity) && options.quantity > 0
        ? options.quantity
        : 1;
    const itemKey = createItemKey(product.id, selectedSize);

    setCartItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.itemKey === itemKey);

      if (existingItem) {
        return currentItems.map((item) =>
          item.itemKey === itemKey
            ? { ...item, quantity: item.quantity + quantityToAdd }
            : item
        );
      }

      return [
        ...currentItems,
        {
          ...product,
          itemKey,
          quantity: quantityToAdd,
          selectedSize,
        },
      ];
    });
  };

  const updateQuantity = (itemKey, quantity) => {
    setCartItems((currentItems) =>
      currentItems.flatMap((item) => {
        if (item.itemKey !== itemKey) {
          return [item];
        }

        if (quantity <= 0) {
          return [];
        }

        return [{ ...item, quantity }];
      })
    );
  };

  const removeFromCart = (itemKey) => {
    setCartItems((currentItems) =>
      currentItems.filter((item) => item.itemKey !== itemKey)
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        addToCart,
        cartCount,
        cartItems,
        cartTotal,
        clearCart,
        removeFromCart,
        updateQuantity,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }

  return context;
}
