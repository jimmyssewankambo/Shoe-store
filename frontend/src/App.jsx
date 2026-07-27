import { Route, Routes } from "react-router-dom";
import HeroVideo from "./components/HeroVideo.jsx";
import CategoryGrid from "./components/CategoryGrid.jsx";
import Navigatebar from "./components/Navigatebar.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Favorites from "./pages/Favorites.jsx";
import OrderConfirmation from "./pages/OrderConfirmation.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Products from "./pages/Products.jsx";
import Transportation from "./pages/Transportation.jsx";

function HomePage() {
  return (
    <>
      <HeroVideo />
      <CategoryGrid />
    </>
  );
}

function App() {
  return (
    <>
      <Navigatebar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/transportation" element={<Transportation />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>
    </>
  );
}

export default App;
