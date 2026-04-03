import { Clock, MapPin, Plus, Search, Star } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const FILTERS = ["All", "Fast Food", "Biryani", "Sweets", "Snacks", "Chinese"];

const RESTAURANTS = [
  {
    name: "Binpur Dhaba",
    cuisine: "North Indian \u00b7 Biryani",
    rating: 4.5,
    time: "25-30 min",
    deliveryFee: "\u20b915",
    from: "from-amber-600",
    to: "to-orange-700",
    tag: "Popular",
  },
  {
    name: "Fresh Bites Cafe",
    cuisine: "Fast Food \u00b7 Sandwiches",
    rating: 4.2,
    time: "20-25 min",
    deliveryFee: "Free",
    from: "from-green-600",
    to: "to-teal-700",
    tag: "Free Delivery",
  },
];

const MENU_ITEMS = [
  {
    name: "Chicken Biryani",
    description: "Aromatic basmati rice with tender chicken pieces",
    price: "\u20b9180",
    from: "from-amber-400",
    to: "to-orange-500",
    veg: false,
  },
  {
    name: "Veg Thali",
    description: "Complete meal with 4 dishes, roti, and rice",
    price: "\u20b9120",
    from: "from-green-400",
    to: "to-emerald-500",
    veg: true,
  },
  {
    name: "Masala Chai",
    description: "Classic spiced tea with ginger and cardamom",
    price: "\u20b925",
    from: "from-amber-300",
    to: "to-yellow-500",
    veg: true,
  },
  {
    name: "Samosa (4 pcs)",
    description: "Crispy potato-filled pastry with green chutney",
    price: "\u20b940",
    from: "from-yellow-400",
    to: "to-amber-500",
    veg: true,
  },
];

export default function FoodPage() {
  const [activeFilter, setActiveFilter] = useState("All");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="pb-4"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h1 className="font-display font-bold text-xl text-foreground">
          Order from nearby <span className="text-primary">restaurants</span>
        </h1>
        <p className="text-muted-foreground text-sm mt-0.5">
          Binpur area delivery
        </p>
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search restaurants or dishes..."
            className="w-full pl-9 pr-4 py-2.5 bg-muted rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary/30 transition-all"
            data-ocid="food.search.input"
          />
        </div>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 mb-4">
        {FILTERS.map((filter, i) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActiveFilter(filter)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
              activeFilter === filter
                ? "gradient-red text-white shadow-sm"
                : "bg-muted text-muted-foreground"
            }`}
            data-ocid={`food.filter.tab.${i + 1}`}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Restaurants */}
      <div className="px-4 mb-5">
        <h2 className="font-display font-bold text-base mb-3 text-foreground">
          Restaurants Near You
        </h2>
        <div className="space-y-3">
          {RESTAURANTS.map((r, i) => (
            <motion.div
              key={r.name}
              className="bg-card rounded-2xl overflow-hidden shadow-card flex gap-0"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1, duration: 0.2 }}
              data-ocid={`food.restaurant.item.${i + 1}`}
            >
              <div
                className={`w-24 flex-shrink-0 bg-gradient-to-br ${r.from} ${r.to} flex items-center justify-center`}
                style={{ minHeight: "90px" }}
              >
                <span className="text-white font-bold text-xs text-center px-1">
                  {r.name.split(" ")[0]}
                </span>
              </div>
              <div className="flex-1 py-3 px-3">
                <div className="flex items-start justify-between gap-1 mb-1">
                  <p className="font-bold text-sm text-foreground leading-tight">
                    {r.name}
                  </p>
                  <span className="text-[10px] bg-green-50 text-green-700 font-bold px-1.5 py-0.5 rounded-full flex-shrink-0">
                    {r.tag}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">
                  {r.cuisine}
                </p>
                <div className="flex items-center gap-3 text-xs">
                  <div className="flex items-center gap-0.5">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="font-semibold text-foreground">
                      {r.rating}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    <span>{r.time}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-muted-foreground">
                    <MapPin className="w-3 h-3" />
                    <span>{r.deliveryFee}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-4">
        <h2 className="font-display font-bold text-base mb-3 text-foreground">
          Popular Dishes
        </h2>
        <div className="space-y-3">
          {MENU_ITEMS.map((item, i) => (
            <motion.div
              key={item.name}
              className="bg-card rounded-2xl overflow-hidden shadow-card flex"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.2 }}
              data-ocid={`food.menu.item.${i + 1}`}
            >
              <div
                className={`w-20 h-20 flex-shrink-0 bg-gradient-to-br ${item.from} ${item.to}`}
              />
              <div className="flex-1 py-3 px-3 flex items-center gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <div
                      className={`w-3.5 h-3.5 rounded-sm border-2 flex-shrink-0 flex items-center justify-center ${
                        item.veg ? "border-green-600" : "border-red-600"
                      }`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${item.veg ? "bg-green-600" : "bg-red-600"}`}
                      />
                    </div>
                    <p className="font-bold text-sm text-foreground truncate">
                      {item.name}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug mb-1 line-clamp-2">
                    {item.description}
                  </p>
                  <p className="font-bold text-sm text-foreground">
                    {item.price}
                  </p>
                </div>
                <button
                  type="button"
                  className="w-8 h-8 gradient-red rounded-full flex items-center justify-center flex-shrink-0 active:scale-95 transition-transform"
                  onClick={() => toast.success(`Added ${item.name} to cart!`)}
                  data-ocid={`food.add.button.${i + 1}`}
                >
                  <Plus className="w-5 h-5 text-white" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
