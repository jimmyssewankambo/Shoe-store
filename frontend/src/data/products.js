import chillImage from "../pages/ShoePhotos/Chill.jpg";

const menSizes = [41, 42, 43, 44, 45, 46];
const womenSizes = [36, 37, 38, 39, 40, 41];
const kidsSizes = [28, 29, 30, 31, 32, 33, 34];
const unisexSizes = [39, 40, 41, 42, 43, 44];

export const products = [
  {
    id: 1,
    name: "Air Flex Runner",
    category: "men",
    featuredRank: 1,
    price: 100000,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=900&q=80",
    ],
    description: "Premium running sneaker built for comfort, speed, and all-day support.",
    story:
      "Built for daily miles and polished enough for the city, Air Flex Runner blends breathable structure with a cushioned ride that stays sharp from morning to late evening.",
    sizes: menSizes,
    highlights: [
      "Responsive foam cushioning for long-wear comfort",
      "Breathable performance upper with sculpted support",
      "Refined silhouette that moves from track to street",
    ],
    microcopy:
      "Crafted for everyday movement and elevated style. Limited quantities available in selected sizes.",
    tags: ["running", "sport", "performance"],
  },
  {
    id: 2,
    name: "Urban Court Low",
    category: "men",
    featuredRank: 2,
    price: 150000,
    image:
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=900&q=80",
    ],
    description: "Clean court-inspired styling with a polished streetwear finish.",
    story:
      "Urban Court Low takes classic court proportions and refines them with a softer finish, premium trim, and enough comfort to wear from lunch meetings to late-night plans.",
    sizes: menSizes,
    highlights: [
      "Minimal upper with elevated premium detailing",
      "Cushioned footbed for effortless day-to-night wear",
      "Street-ready balance of structure and softness",
    ],
    microcopy:
      "A polished staple for refined everyday dressing. Easy returns within 14 days on eligible orders.",
    tags: ["street", "court", "lifestyle"],
  },
  {
    id: 3,
    name: "Luxe Street Lift",
    category: "women",
    featuredRank: 3,
    price: 150000,
    image:
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80",
    ],
    description: "An elevated platform sneaker that balances softness, height, and shine.",
    story:
      "Luxe Street Lift is designed for bold everyday dressing, with a balanced platform, smooth finish, and a lifted profile that still feels light underfoot.",
    sizes: womenSizes,
    highlights: [
      "Cushioned platform base with stable support",
      "Soft-touch upper with a refined glossy finish",
      "Made to sharpen denim, tailoring, or evening layers",
    ],
    microcopy:
      "Premium materials, secure checkout, and effortless styling in one statement pair.",
    tags: ["platform", "fashion", "street"],
  },
  {
    id: 4,
    name: "Cloud Motion",
    category: "women",
    featuredRank: 4,
    price: 125000,
    image:
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80",
    ],
    description: "Lightweight cushioning and a sleek silhouette for effortless daily wear.",
    story:
      "Cloud Motion is the easy favorite: light underfoot, streamlined through the upper, and versatile enough to pair with relaxed tailoring, activewear, or off-duty layers.",
    sizes: womenSizes,
    highlights: [
      "Lightweight cushioning tuned for everyday comfort",
      "Soft interior lining and flexible movement",
      "Quiet luxury finish with an athletic edge",
    ],
    microcopy:
      "Designed for movement, softened for comfort, and finished with understated elegance.",
    tags: ["athleisure", "sport", "lightweight"],
  },
  {
    id: 5,
    name: "Mini Sprint",
    category: "kids",
    featuredRank: 6,
    price: 75000,
    image:
      "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=80",
    ],
    description: "A durable everyday kids sneaker made for fast feet and busy afternoons.",
    story:
      "Mini Sprint keeps up with school runs, playdates, and weekend plans thanks to a grippy sole, easy comfort, and a playful shape that still feels polished.",
    sizes: kidsSizes,
    highlights: [
      "Play-ready sole with reliable grip",
      "Lightweight comfort for all-day movement",
      "Built to handle busy routines and repeat wear",
    ],
    microcopy:
      "Comfort-first construction with dependable materials for everyday wear.",
    tags: ["kids", "play", "sport"],
  },
  {
    id: 6,
    name: "Play Zone Max",
    category: "kids",
    featuredRank: 7,
    price: 70000,
    image:
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1514989940723-e8e51635b782?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=80",
    ],
    description: "Playground-ready comfort with a flexible sole and easy-on attitude.",
    story:
      "Play Zone Max is designed for motion and simplicity, with flexible cushioning, easy wearability, and an energetic profile that feels fun without losing durability.",
    sizes: kidsSizes,
    highlights: [
      "Flexible outsole for active movement",
      "Comfort-focused fit for long school days",
      "Durable build with easy everyday styling",
    ],
    microcopy:
      "Easy returns, comfortable wear, and a durable finish for busy little feet.",
    tags: ["kids", "active", "play"],
  },
  {
    id: 7,
    name: "Velocity Sale Edition",
    category: "sale",
    featuredRank: 5,
    price: 90000,
    oldPrice: 145000,
    image:
      "https://images.unsplash.com/photo-1608256246200-53e8b47b2f80?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1608256246200-53e8b47b2f80?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    ],
    description: "A sporty favorite with bold energy and a limited-time sale price.",
    story:
      "Velocity Sale Edition gives you athletic attitude, generous cushioning, and one of the strongest value plays in the current drop without losing the premium finish.",
    sizes: unisexSizes,
    highlights: [
      "Performance-inspired silhouette at a sale price",
      "Responsive comfort for busy daily wear",
      "Limited availability in selected sizes",
    ],
    microcopy:
      "Limited quantities available in selected sizes. Free delivery on qualifying orders.",
    tags: ["sale", "sport", "running"],
  },
  {
    id: 8,
    name: "Classic Street Deal",
    category: "sale",
    featuredRank: 8,
    price: 50000,
    oldPrice: 100000,
    image:
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=900&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1603808033192-082d6919d3e1?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=80",
    ],
    description: "Retro street style, everyday comfort, and one of the best values in the drop.",
    story:
      "Classic Street Deal brings a vintage streetwear attitude to a softer everyday sole, making it an easy wardrobe anchor with a compelling sale price.",
    sizes: unisexSizes,
    highlights: [
      "Retro-inspired upper with easy styling range",
      "Soft interior feel built for repeat wear",
      "Strong value without losing visual impact",
    ],
    microcopy:
      "A rare value piece with premium energy and secure checkout on every order.",
    tags: ["sale", "street", "retro"],
  },
  {
    id: 9,
    name: "Jimmy Choo",
    category: "men",
    featuredRank: 9,
    price: 75000,
    image: chillImage,
    gallery: [
      chillImage,
      "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80",
    ],
    description: "A statement-making pair with a premium look and a relaxed, versatile profile.",
    story:
      "Jimmy Choo leans into statement dressing with a softer everyday profile, making it an easy option for sharp casual looks that still feel comfortable and modern.",
    sizes: menSizes,
    highlights: [
      "Statement profile with easy everyday wearability",
      "Versatile styling for elevated casual outfits",
      "Comfort-focused shape with premium visual presence",
    ],
    microcopy:
      "Crafted to stand out without feeling loud. Limited pairs remain in selected sizes.",
    tags: ["statement", "luxury", "street"],
  },
];

export const categoryLabelMap = {
  men: "Men",
  women: "Women",
  kids: "Kids",
  sale: "Hot Sale",
};

export const collectionTitleMap = {
  all: "All Products",
  men: "Men's Collection",
  women: "Women's Collection",
  kids: "Kids' Collection",
  sale: "Sale Collection",
};

export const categoryOptions = [
  { value: "all", label: "All" },
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
  { value: "kids", label: "Kids" },
  { value: "sale", label: "Hot Sale" },
];

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "name-asc", label: "Name: A-Z" },
  { value: "name-desc", label: "Name: Z-A" },
];

export const shoppingBenefits = [
  {
    title: "Free shipping",
    copy: "Available on qualifying orders across selected delivery zones.",
  },
  {
    title: "Easy returns",
    copy: "Return eligible pairs within 14 days for a smoother post-purchase experience.",
  },
  {
    title: "Secure checkout",
    copy: "Protected payment flow with clear order confirmation and delivery updates.",
  },
  {
    title: "Premium materials",
    copy: "Chosen for comfort, repeat wear, and a finish that feels elevated in hand.",
  },
];

export const formatPrice = (price) => `UGX ${price.toLocaleString("en-US")}`;

export const formatSizeLabel = (size) => `EU ${size}`;

export const getProductById = (id) => products.find((product) => product.id === id);

export const getRelatedProducts = (product, limit = 4) => {
  const sameCategory = products.filter(
    (candidate) => candidate.id !== product.id && candidate.category === product.category
  );

  const fallbackProducts = products.filter(
    (candidate) =>
      candidate.id !== product.id &&
      candidate.category !== product.category
  );

  return [...sameCategory, ...fallbackProducts]
    .sort((firstProduct, secondProduct) => {
      if (firstProduct.featuredRank !== secondProduct.featuredRank) {
        return firstProduct.featuredRank - secondProduct.featuredRank;
      }

      return firstProduct.name.localeCompare(secondProduct.name);
    })
    .slice(0, limit);
};
