import React, { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

import { CartProvider } from "./context/CartContext.jsx";
import { FavoritesProvider } from "./context/FavoritesContext.jsx";
import { ProductProvider } from "./context/ProductContext.jsx";
import { DeliveryProvider } from "./context/DeliveryContext.jsx";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ProductProvider>
      <DeliveryProvider>
        <FavoritesProvider>
          <CartProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </CartProvider>
        </FavoritesProvider>
      </DeliveryProvider>
    </ProductProvider>
  </StrictMode>
);