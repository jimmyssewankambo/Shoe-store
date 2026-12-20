import { useProducts } from "./ProductContext.jsx";
import { useEffect, useState } from "react";
import { CartContext } from "./CartContextObject.js";

const STORAGE_KEY = "treasures-cart";
const getDefaultSize = (product) =>
  product.variants?.find((variant) => variant.stock > 0)?.size ?? null;

const getAvailableStock = (product, selectedSize) => {
  const variant = product.variants?.find(
    (variant) => Number(variant.size) === Number(selectedSize)
  );

  return Math.max(0, Number(variant?.stock) || 0);
};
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
  const { products, loading, error } = useProducts();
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
  if (loading || error) return;

  setCartItems((currentItems) =>
    currentItems.flatMap((item) => {
      const currentProduct = products.find(
        (product) => product.id === item.id
      );

      if (!currentProduct) {
        return [];
      }

      const selectedSize = Number(item.selectedSize);

      const availableStock = getAvailableStock(
        currentProduct,
        selectedSize
      );

      if (availableStock <= 0) {
        return [];
      }

      return [
        {
          ...item,
          ...currentProduct,
          itemKey: createItemKey(
            currentProduct.id,
            selectedSize
          ),
          selectedSize,
          quantity: Math.min(
            Math.max(1, Math.floor(item.quantity)),
            availableStock
          ),
        },
      ];
    })
  );
}, [products, loading, error]);


const addToCart = (product, options = {}) => {
  if (loading || error) return;

  const currentProduct = products.find(
    (item) => item.id === product.id
  );

  if (!currentProduct) return;

  const selectedSize =
    options.selectedSize ?? getDefaultSize(currentProduct);

  if (selectedSize === null) return;

  const availableStock = getAvailableStock(
    currentProduct,
    selectedSize
  );

  if (availableStock <= 0) return;

  const quantityToAdd =
    Number.isInteger(options.quantity) && options.quantity > 0
      ? options.quantity
      : 1;

  const itemKey = createItemKey(
    currentProduct.id,
    selectedSize
  );

  setCartItems((currentItems) => {
    const existingItem = currentItems.find(
      (item) => item.itemKey === itemKey
    );

    if (existingItem) {
      return currentItems.map((item) =>
        item.itemKey === itemKey
          ? {
              ...item,
              ...currentProduct,
              itemKey,
              selectedSize,
              quantity: Math.min(
                item.quantity + quantityToAdd,
                availableStock
              ),
            }
          : item
      );
    }

    return [
      ...currentItems,
      {
        ...currentProduct,
        itemKey,
        quantity: Math.min(quantityToAdd, availableStock),
        selectedSize,
      },
    ];
  });
};



const updateQuantity = (itemKey, quantity) => {
  if (!Number.isInteger(quantity)) return;

  setCartItems((currentItems) =>
    currentItems.flatMap((item) => {
      if (item.itemKey !== itemKey) {
        return [item];
      }

      if (quantity <= 0) {
        return [];
      }

      if (loading || error) {
        return [item];
      }

      const currentProduct = products.find(
        (product) => product.id === item.id
      );

      if (!currentProduct) {
        return [item];
      }

      const availableStock = getAvailableStock(
        currentProduct,
        item.selectedSize
      );

      if (availableStock <= 0) {
        return [item];
      }

      return [
        {
          ...item,
          ...currentProduct,
          itemKey: item.itemKey,
          selectedSize: item.selectedSize,
          quantity: Math.min(quantity, availableStock),
        },
      ];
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
