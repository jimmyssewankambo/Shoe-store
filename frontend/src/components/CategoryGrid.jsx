import { useProducts } from "../context/ProductContext.jsx";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import "./CategoryGrid.css";

function CategoryGrid() {

const { products, loading, error } = useProducts();

const getCategoryCount = (category) =>
  products.filter(
    (product) => product.category === category
  ).length;

const maxDiscount = products.reduce((highest, product) => {
  if (!product.oldPrice || product.oldPrice <= product.price) {
    return highest;
  }

  const discount = Math.floor(
    ((product.oldPrice - product.price) /
      product.oldPrice) * 100
  );

  return Math.max(highest, discount);
}, 0);

  const categories = [
    {
      title: "Men",
      category: "men",
      subtitle: "New Arrivals",
      image:
        "https://encrypted-tbn1.gstatic.com/shopping?q=tbn:ANd9GcRB8fMQ3wtO4ELrQLw6YGpueBRo1mlxFv6pIebjJNKbaPkZ3WWenkZPDqWPkierOu1E6zfXneJXkvV4yQqbUWO8gSPdP8d6Cg",
      link: "/products?category=men",
    },
    {
      title: "Women",
      category: "women",
      subtitle: "Spring Edit",
      image:
        "https://assets.christiandior.com/is/image/diorprod/KCT259VVVS900_SBG_E02?$r9x10_raw$&crop=0,0,4000,5000&wid=1024&hei=1107&scale=0.5535&bfc=on&qlt=85",
      link: "/products?category=women",
    },
    {
      title: "Kids",
      category: "kids",
      subtitle: "Playground Styles",
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTPCe0eecvlSSiixm0RFhPgyATp5sypYfaiaR64GNJrsA&s=10",
      link: "/products?category=kids",
    },
    {
      title: "Sale",
      category: "sale",
      subtitle: maxDiscount > 0
  ? `Up to ${maxDiscount}% Off`
  : "Explore Offers",
      image:
        "https://img.freepik.com/free-photo/paper-style-black-friday-arrangement_23-2149074036.jpg",
      link: "/products?category=sale",
    },
  ];

  useEffect(() => {
    const cards = document.querySelectorAll(".category-card");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          } else {
            entry.target.classList.remove("active");
          }
        });
      },
      {
        root: null,
        threshold: 0.35,
        rootMargin: "-25% 0px -25% 0px",
      },
    );

    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="category-section">
      <div className="category-grid">
        {categories.map((cat) => (
          <Link
            key={cat.title}
            to={cat.link}
            className="category-card fade-in"
            style={{ backgroundImage: `url("${cat.image}")` }}
          >
            <div className="glass-overlay"></div>

           
<div className="card-content">
  <h2>{cat.title}</h2>

  <p className="category-sub">{cat.subtitle}</p>

  {!loading && !error && (
    <p className="category-count">
      {getCategoryCount(cat.category)}{" "}
      {getCategoryCount(cat.category) === 1
        ? "product"
        : "products"}
    </p>
  )}

  <span className="glass-btn">Shop Now</span>
</div>

          </Link>
        ))}
      </div>
    </section>
  );
}

export default CategoryGrid;