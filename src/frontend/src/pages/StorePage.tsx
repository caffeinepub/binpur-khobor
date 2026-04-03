import { Search, ShoppingCart, SlidersHorizontal, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const CATEGORIES = ["All", "Electronics", "Clothing", "Food", "Beauty", "Toys"];

const PRODUCTS = [
  {
    name: "Wireless Earbuds Pro",
    price: "\u20b91,299",
    originalPrice: "\u20b92,499",
    rating: 4.5,
    reviews: 342,
    from: "from-slate-600",
    to: "to-blue-700",
    badge: "48% off",
  },
  {
    name: "Cotton Kurta Set",
    price: "\u20b9649",
    originalPrice: "\u20b91,200",
    rating: 4.2,
    reviews: 187,
    from: "from-rose-400",
    to: "to-pink-600",
    badge: "46% off",
  },
  {
    name: "Fresh Mango 1kg",
    price: "\u20b989",
    originalPrice: "\u20b9120",
    rating: 4.7,
    reviews: 521,
    from: "from-amber-400",
    to: "to-orange-500",
    badge: "Fresh",
  },
  {
    name: "Vitamin C Glow Serum",
    price: "\u20b9499",
    originalPrice: "\u20b9899",
    rating: 4.4,
    reviews: 264,
    from: "from-pink-400",
    to: "to-purple-600",
    badge: "44% off",
  },
  {
    name: "Junior Cricket Bat",
    price: "\u20b91,899",
    originalPrice: "\u20b93,500",
    rating: 4.3,
    reviews: 95,
    from: "from-green-500",
    to: "to-emerald-700",
    badge: "45% off",
  },
  {
    name: "Plush Soft Doll",
    price: "\u20b9349",
    originalPrice: "\u20b9599",
    rating: 4.6,
    reviews: 156,
    from: "from-pink-300",
    to: "to-rose-500",
    badge: "41% off",
  },
];

export default function StorePage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = PRODUCTS.filter(
    (p) =>
      searchQuery === "" ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="pb-4"
    >
      {/* Search Bar */}
      <div className="sticky top-0 bg-card z-10 px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              data-ocid="store.search.input"
            />
          </div>
          <button
            type="button"
            className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0"
            data-ocid="store.filter.button"
          >
            <SlidersHorizontal className="w-5 h-5 text-foreground" />
          </button>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 py-3">
        {CATEGORIES.map((cat, i) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
              activeCategory === cat
                ? "gradient-orange text-white shadow-sm"
                : "bg-muted text-muted-foreground hover:bg-secondary"
            }`}
            data-ocid={`store.category.tab.${i + 1}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-2 gap-3 px-4">
        {filtered.map((product, i) => (
          <motion.div
            key={product.name}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.2 }}
            className="bg-card rounded-2xl overflow-hidden shadow-card"
            data-ocid={`store.product.item.${i + 1}`}
          >
            <div
              className={`w-full bg-gradient-to-br ${product.from} ${product.to} relative`}
              style={{ aspectRatio: "1" }}
            >
              <span className="absolute top-2 left-2 bg-white/90 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                {product.badge}
              </span>
              <button
                type="button"
                className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center"
              >
                <ShoppingCart className="w-3.5 h-3.5 text-primary" />
              </button>
            </div>
            <div className="p-3">
              <p className="text-sm font-semibold text-foreground leading-tight mb-1 line-clamp-2">
                {product.name}
              </p>
              <div className="flex items-center gap-1 mb-2">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                <span className="text-xs text-muted-foreground font-medium">
                  {product.rating} ({product.reviews})
                </span>
              </div>
              <div className="flex items-baseline gap-1.5 mb-2.5">
                <span className="text-sm font-bold text-foreground">
                  {product.price}
                </span>
                <span className="text-xs text-muted-foreground line-through">
                  {product.originalPrice}
                </span>
              </div>
              <button
                type="button"
                className="w-full gradient-orange text-white text-xs font-bold py-2 rounded-xl active:scale-95 transition-transform"
                onClick={() => toast.success(`Added ${product.name} to cart!`)}
                data-ocid={`store.cart.button.${i + 1}`}
              >
                Add to Cart
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
