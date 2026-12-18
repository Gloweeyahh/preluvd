import Link from "next/link";
import CategoryIcon from "@/components/category-icon";

const categories = [
  { name: "Fashion", slug: "fashion", icon: "fashion", detail: "Clothing, everyday style and statement pieces" },
  { name: "Electronics", slug: "electronics", icon: "electronics", detail: "Phones, gadgets and useful tech" },
  { name: "Bags", slug: "bags", icon: "bags", detail: "Everyday bags, totes and special finds" },
  { name: "Shoes", slug: "shoes", icon: "shoes", detail: "Sneakers, heels and pairs worth keeping" },
  { name: "Home", slug: "home", icon: "home", detail: "Pieces that make a space feel like yours" },
  { name: "Beauty", slug: "beauty", icon: "beauty", detail: "Beauty tools and personal-care finds" },
  { name: "Sports", slug: "sports", icon: "sports", detail: "Fitness, outdoor and sporting essentials" },
  { name: "More to explore", slug: "others", icon: "other", detail: "The unexpected finds you didn't know you needed" },
] as const;

export default function CategoriesPage() {
  return (
    <main className="catalog-page categories-page">
      <div className="catalog-shell">
        <div className="catalog-heading">
          <p className="section-kicker">PRE-LOVED MARKETPLACE</p>
          <h1>Shop by category</h1>
          <p>Browse fashion, gadgets, bags, shoes and more.</p>
        </div>
        <div className="categories-grid">
          {categories.map((category, index) => (
            <Link className="category-tile" href={`/search?category=${category.slug}`} key={category.slug}>
              <span className="category-tile-art"><CategoryIcon name={category.icon} /></span>
              <span className="category-tile-copy"><strong>{category.name}</strong><small>{category.detail}</small></span>
              <span className="category-tile-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
