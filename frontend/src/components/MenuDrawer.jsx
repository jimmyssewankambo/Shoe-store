import { FiX } from "react-icons/fi";
import { Link } from "react-router-dom";
import "./MenuDrawer.css";

export default function MenuDrawer({ open, setOpen }) {
  const shopItems = [
    { label: "All Products", to: "/products" },
    { label: "Women", to: "/products?category=women" },
    { label: "Men", to: "/products?category=men" },
    { label: "Kids", to: "/products?category=kids" },
    { label: "Hot Sale", to: "/products?category=sale" },
  ];

  return (
    <>
      <button
        type="button"
        className={`overlay ${open ? "show" : ""}`}
        onClick={() => setOpen(false)}
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
      />

      <div
        className={`drawer ${open ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        aria-hidden={!open}
      >
        <div className="drawer-header">
          <button
            type="button"
            className="close-button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          >
            <FiX className="close-icon" />
          </button>
        </div>

        <div className="drawer-section">
          <h3 className="section-title">Shop</h3>
          {shopItems.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="drawer-item"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="drawer-section">
          <h3 className="section-title">Information</h3>
          <Link
            to="/about"
            className="drawer-item"
            onClick={() => setOpen(false)}
          >
            About Us


          </Link>
         <Link
  to="/store-locator"
  className="drawer-item"
  onClick={() => setOpen(false)}
>
  Store Locator
</Link>


<Link
  to="/contact"
  className="drawer-item"
  onClick={() => setOpen(false)}
>
  Contact Us
</Link>
          <Link
            to="/track-order"
            className="drawer-item"
            onClick={() => setOpen(false)}
          >
            Track Order
          </Link>
        </div>
      </div>
    </>
  );
}
