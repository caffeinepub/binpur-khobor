import type { Page } from "@/types";
import {
  Heart,
  MessageCircle,
  Package,
  PlusCircle,
  Search,
  Share2,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Users,
  Users2,
  UtensilsCrossed,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

interface HomePageProps {
  setActivePage: (page: Page) => void;
  isAdmin?: boolean;
  userName?: string;
}

const STORIES = [
  {
    name: "Your Story",
    isOwn: true,
    from: "from-amber-400",
    to: "to-orange-500",
  },
  { name: "Riya", isOwn: false, from: "from-pink-400", to: "to-purple-500" },
  { name: "Amit", isOwn: false, from: "from-blue-400", to: "to-indigo-500" },
  { name: "Cafe", isOwn: false, from: "from-green-400", to: "to-teal-500" },
  { name: "Shop", isOwn: false, from: "from-orange-400", to: "to-red-500" },
  { name: "News", isOwn: false, from: "from-yellow-400", to: "to-orange-500" },
  { name: "Sports", isOwn: false, from: "from-blue-500", to: "to-cyan-400" },
];

const POSTS = [
  {
    user: "Riya Sen",
    handle: "@riya_binpur",
    time: "2h ago",
    content:
      "Beautiful evening at Binpur! The sunset was absolutely stunning today. Connect with your community right here.",
    likes: 142,
    comments: 18,
    imgFrom: "from-amber-400",
    imgVia: "via-orange-400",
    imgTo: "to-red-500",
    avatarFrom: "from-pink-400",
    avatarTo: "to-purple-500",
    initials: "RS",
  },
  {
    user: "Amit Kumar",
    handle: "@amit_kumar",
    time: "4h ago",
    content:
      "Check out this amazing new restaurant in Binpur market! Must try their biryani. Highly recommend!",
    likes: 87,
    comments: 24,
    imgFrom: "from-green-400",
    imgVia: "via-teal-400",
    imgTo: "to-blue-500",
    avatarFrom: "from-blue-400",
    avatarTo: "to-indigo-500",
    initials: "AK",
  },
  {
    user: "Priya Das",
    handle: "@priya_das",
    time: "6h ago",
    content:
      "Shopping haul from Binpur Store! Got some amazing deals today. Everything under budget!",
    likes: 215,
    comments: 42,
    imgFrom: "from-blue-500",
    imgVia: "via-purple-500",
    imgTo: "to-pink-500",
    avatarFrom: "from-orange-400",
    avatarTo: "to-red-500",
    initials: "PD",
  },
];

const FEATURE_CARDS = [
  {
    icon: ShoppingBag,
    title: "Shopping Store",
    subtitle: "10,000+ Products",
    gradientClass: "gradient-orange",
    page: "store" as Page,
  },
  {
    icon: UtensilsCrossed,
    title: "Food Delivery",
    subtitle: "30 min delivery",
    gradientClass: "gradient-red",
    page: "food" as Page,
  },
  {
    icon: ShoppingCart,
    title: "Grocery",
    subtitle: "Fresh & Fast",
    gradientClass: "gradient-green",
    page: "store" as Page,
  },
  {
    icon: Users,
    title: "Social Feed",
    subtitle: "Connect & Share",
    gradientClass: "gradient-dark",
    page: "home" as Page,
  },
];

export default function HomePage({ setActivePage, isAdmin }: HomePageProps) {
  const comingSoon = () =>
    toast.info("Coming soon! Full feature launching next.");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* Hero Banner */}
      <section
        className="relative bg-black overflow-hidden"
        style={{ aspectRatio: "16/9" }}
      >
        <img
          src="/assets/generated/binpur-village-hero.dim_1200x800.jpg"
          alt="Binpur aerial view"
          className="absolute inset-0 w-full h-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h1
            className="font-display font-black text-white text-shadow-hero leading-tight"
            style={{
              fontSize: "clamp(1.8rem, 8vw, 2.5rem)",
              letterSpacing: "-0.02em",
            }}
          >
            Dear Binpur
          </h1>
          <p className="text-gray-200 mt-1.5 text-sm text-shadow-sm font-medium">
            Connect. Shop. Eat. All in One App
          </p>
          {isAdmin && (
            <div className="mt-2 flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-amber-400 text-xs font-bold">Admin</span>
            </div>
          )}
        </div>
      </section>

      {/* Search Bar */}
      <div className="px-4 py-3 bg-background sticky top-0 z-10 border-b border-border">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search products, restaurants, posts..."
            readOnly
            onClick={comingSoon}
            className="w-full bg-gray-100 text-gray-800 placeholder-gray-500 rounded-full pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
            data-ocid="home.search.search_input"
          />
        </div>
      </div>

      {/* Stories Row */}
      <section className="py-3 border-b border-border">
        <div className="flex gap-3 overflow-x-auto hide-scrollbar px-4 pb-1">
          {STORIES.map((story, i) => (
            <button
              key={story.name}
              type="button"
              onClick={comingSoon}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 active:scale-95 transition-transform"
              data-ocid={`home.stories.item.${i + 1}`}
            >
              <div
                className={`w-14 h-14 rounded-full bg-gradient-to-br ${story.from} ${story.to} p-[2.5px]`}
              >
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                  {story.isOwn ? (
                    <PlusCircle className="w-7 h-7 text-amber-500" />
                  ) : (
                    <div
                      className={`w-[calc(100%-2px)] h-[calc(100%-2px)] rounded-full bg-gradient-to-br ${story.from} ${story.to} flex items-center justify-center`}
                    >
                      <span className="text-white font-bold text-sm">
                        {story.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <span className="text-[11px] font-medium text-foreground">
                {story.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Feature Cards */}
      <section className="px-4 py-4 border-b border-border">
        <div className="grid grid-cols-2 gap-3">
          {FEATURE_CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <motion.button
                key={card.title}
                type="button"
                className={`${card.gradientClass} rounded-2xl p-4 flex flex-col gap-2 text-white shadow-card active:scale-95 transition-transform`}
                onClick={() => setActivePage(card.page)}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07, duration: 0.3 }}
                data-ocid={`home.feature.card.${i + 1}`}
              >
                <Icon className="w-7 h-7" />
                <div>
                  <p className="font-display font-bold text-[13px] leading-tight">
                    {card.title}
                  </p>
                  <p className="text-[11px] text-white/75 mt-0.5">
                    {card.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Quick Stats */}
      <section className="px-4 py-3 border-b border-border">
        <div className="flex gap-2 justify-between">
          <div className="flex items-center gap-1.5 bg-amber-50 rounded-full px-3 py-1.5">
            <Users2 className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-xs font-semibold text-amber-700">
              2.4K+ Users
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-orange-50 rounded-full px-3 py-1.5">
            <Package className="w-3.5 h-3.5 text-orange-600" />
            <span className="text-xs font-semibold text-orange-700">
              500+ Products
            </span>
          </div>
          <div className="flex items-center gap-1.5 bg-green-50 rounded-full px-3 py-1.5">
            <Store className="w-3.5 h-3.5 text-green-600" />
            <span className="text-xs font-semibold text-green-700">
              50+ Restaurants
            </span>
          </div>
        </div>
      </section>

      {/* Social Feed */}
      <section className="pb-4">
        <div className="flex items-center justify-between px-4 py-3">
          <h2 className="font-display font-bold text-base text-foreground">
            Latest from Binpur
          </h2>
          <button
            type="button"
            className="text-primary text-sm font-semibold"
            onClick={comingSoon}
          >
            See all
          </button>
        </div>
        <div className="space-y-4">
          {POSTS.map((post, i) => (
            <motion.article
              key={post.user}
              className="bg-card border-y border-border"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1, duration: 0.25 }}
              data-ocid={`home.feed.item.${i + 1}`}
            >
              {/* Post header */}
              <div className="flex items-center gap-3 px-4 py-3">
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-br ${post.avatarFrom} ${post.avatarTo} flex items-center justify-center flex-shrink-0`}
                >
                  <span className="text-white font-bold text-xs">
                    {post.initials}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {post.user}
                  </p>
                  <p className="text-xs text-muted-foreground">{post.time}</p>
                </div>
                <button
                  type="button"
                  onClick={comingSoon}
                  className="text-xs text-primary font-bold border border-primary/30 px-3 py-1 rounded-full active:scale-95 transition-transform"
                >
                  Follow
                </button>
              </div>

              {/* Post image placeholder */}
              <div
                className={`w-full bg-gradient-to-br ${post.imgFrom} ${post.imgVia} ${post.imgTo}`}
                style={{ aspectRatio: "1" }}
              />

              {/* Post actions */}
              <div className="px-4 pt-3 pb-3">
                <div className="flex items-center gap-4 mb-2">
                  <button
                    type="button"
                    onClick={comingSoon}
                    className="flex items-center gap-1.5 text-muted-foreground hover:text-red-500 transition-colors"
                  >
                    <Heart className="w-5 h-5" />
                    <span className="text-sm font-medium">{post.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={comingSoon}
                    className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">{post.comments}</span>
                  </button>
                  <button
                    type="button"
                    onClick={comingSoon}
                    className="flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  <span className="font-semibold">{post.user}</span>{" "}
                  {post.content}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <footer className="px-4 pb-4 text-center">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-primary transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </footer>
    </motion.div>
  );
}
