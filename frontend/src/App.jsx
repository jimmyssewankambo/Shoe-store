import NotFound from "./pages/NotFound";
import StoreLocator from "./pages/StoreLocator";
import About from "./pages/About";
import Contact from "./pages/Contact";
import { Route, Routes } from "react-router-dom";
import HeroVideo from "./components/HeroVideo.jsx";
import CategoryGrid from "./components/CategoryGrid.jsx";
import Navigatebar from "./components/Navigatebar.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Favorites from "./pages/Favorites.jsx";
import OrderConfirmation from "./pages/OrderConfirmation.jsx";
import OrderTracking from "./pages/OrderTracking.jsx";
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
        <Route path="*" element={<NotFound />} />
        <Route path="/store-locator" element={<StoreLocator />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/" element={<HomePage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/transportation" element={<Transportation />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmation />} />
        <Route path="/track-order" element={<OrderTracking />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/products" element={<Products />} />
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>
    </>
  );
}

export default App;
