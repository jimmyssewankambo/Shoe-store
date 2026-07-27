import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useFavorites } from "../context/FavoritesContext.jsx";
import {
  FiMenu,
  FiSearch,
  FiHeart,
  FiShoppingBag,
} from "react-icons/fi";
import MenuDrawer from "./MenuDrawer";
import "./Navigatebar.css";

export default function Navigatebar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const { favoritesCount } = useFavorites();
  const navLinks = [
    { label: "Shop", to: "/products" },
    { label: "Women", to: "/products?category=women" },
    { label: "Men", to: "/products?category=men" },
    { label: "Sale", to: "/products?category=sale" },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <nav className={`navigatebar ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-left">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu className="nav-icon" />
          </button>

          <div className="nav-links" aria-label="Primary navigation">
            {navLinks.map((item) => (
              <Link key={item.label} to={item.to} className="nav-link">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="nav-center">
          <Link to="/" className="brand">
            TREASURES
          </Link>
        </div>

        <div className="nav-right">
          <div className="search-bar">
            <FiSearch className="search-icon" />
            <input type="text" placeholder="Search" />
          </div>

          <Link
            to="/favorites"
            className="nav-status-link"
            aria-label={`Favorites with ${favoritesCount} saved item${favoritesCount !== 1 ? "s" : ""}`}
          >
            <FiHeart className="nav-icon" />
            <span className="nav-status-label">Saved</span>
            {favoritesCount > 0 && <span className="nav-count">{favoritesCount}</span>}
          </Link>

          <Link
            to="/cart"
            className="nav-status-link"
            aria-label={`Cart with ${cartCount} item${cartCount !== 1 ? "s" : ""}`}
          >
            <FiShoppingBag className="nav-icon" />
            <span className="nav-status-label">Cart</span>
            {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
          </Link>
        </div>
      </nav>

      <MenuDrawer open={open} setOpen={setOpen} />
    </>
  );
}
