
import { supabase } from "./supabase";

function mapProduct(product) {
  const images = [...(product.product_images ?? [])]
    .sort((a, b) => a.position - b.position);

  const variants = [...(product.product_variants ?? [])]
    .sort((a, b) => Number(a.size) - Number(b.size));

  return {
    id: product.id,
    name: product.name,
    category: product.category,
    brand: product.brand,
    featured: product.featured,
    featuredRank: product.featured_rank,

    price: product.sale_price ?? product.price,
    oldPrice: product.sale_price != null
      ? product.price
      : undefined,

    image: product.image_url,
    gallery: images.map((image) => image.image_url),

    description: product.description,
    story: product.story,
    microcopy: product.microcopy,

    tags: product.tags ?? [],
    highlights: product.highlights ?? [],

    sizes: variants.map((variant) => Number(variant.size)),

    variants: variants.map((variant) => ({
      id: variant.id,
      size: Number(variant.size),
      stock: variant.stock,
    })),
  };
}

export async function fetchProducts() {
  const { data, error } = await supabase
    .from("products")
    .select(`
      *,
      product_images (*),
      product_variants (*)
    `)
    .order("featured_rank", { ascending: true });

  if (error) {
    throw error;
  }

  return data.map(mapProduct);
}
