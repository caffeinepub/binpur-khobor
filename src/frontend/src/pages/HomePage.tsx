import { useActor } from "@/hooks/useActor";
import type { Page } from "@/types";
import {
  CheckCircle,
  ChevronRight,
  Clock,
  Copy,
  Gift,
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
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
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

const FOOD_CATEGORIES = [
  "Fast Food",
  "Biryani",
  "Meals",
  "Snacks",
  "Chinese",
  "Sweets",
];

const FEATURED_FOOD = [
  {
    name: "Chicken Biryani",
    price: "\u20b9180",
    from: "from-amber-500",
    to: "to-orange-600",
    veg: false,
    time: "25 min",
  },
  {
    name: "Veg Thali",
    price: "\u20b9120",
    from: "from-green-500",
    to: "to-emerald-600",
    veg: true,
    time: "20 min",
  },
  {
    name: "Samosa (4 pcs)",
    price: "\u20b940",
    from: "from-yellow-500",
    to: "to-amber-600",
    veg: true,
    time: "15 min",
  },
  {
    name: "Masala Chai",
    price: "\u20b925",
    from: "from-amber-300",
    to: "to-yellow-500",
    veg: true,
    time: "10 min",
  },
];

const PREVIEW_RESTAURANTS = [
  {
    name: "Binpur Dhaba",
    cuisine: "North Indian",
    rating: 4.5,
    from: "from-amber-600",
    to: "to-orange-700",
  },
  {
    name: "Fresh Bites Cafe",
    cuisine: "Fast Food",
    rating: 4.2,
    from: "from-green-600",
    to: "to-teal-700",
  },
  {
    name: "Royal Sweets",
    cuisine: "Sweets & Snacks",
    rating: 4.7,
    from: "from-pink-500",
    to: "to-rose-600",
  },
];

interface WalletBalance {
  availableBalance: bigint;
  pendingBalance: bigint;
  totalBalance: bigint;
}

interface ReferralStats {
  referralCode: string;
  completedReferrals: bigint;
  pendingReferrals: bigint;
  maxLimit: bigint;
  isAdmin: boolean;
}

interface AdminSettings {
  referralRewardAmount: bigint;
  minPurchaseAmount: bigint;
  maxReferralLimit: bigint;
  minWithdrawalAmount: bigint;
  referralEnabled: boolean;
}

// Extended actor type for new backend APIs
type ExtendedActor = {
  getOrCreateReferralCode(): Promise<string>;
  getReferralStats(): Promise<ReferralStats>;
  getWalletBalance(): Promise<WalletBalance>;
  getAdminSettings(): Promise<AdminSettings>;
};
export default function HomePage({ setActivePage, isAdmin }: HomePageProps) {
  const { actor } = useActor();
  const comingSoon = () =>
    toast.info("Coming soon! Full feature launching next.");

  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralLoading, setReferralLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState<WalletBalance | null>(
    null,
  );
  const [walletLoading, setWalletLoading] = useState(false);
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(
    null,
  );
  const [adminSettings, setAdminSettings] = useState<AdminSettings | null>(
    null,
  );

  useEffect(() => {
    if (!actor) return;
    const fetchReferralData = async () => {
      setReferralLoading(true);
      setWalletLoading(true);
      try {
        const xActor = actor as unknown as ExtendedActor;
        const [code, stats, balance, settings] = await Promise.all([
          xActor.getOrCreateReferralCode(),
          xActor.getReferralStats(),
          xActor.getWalletBalance(),
          xActor.getAdminSettings(),
        ]);
        setReferralCode(code);
        setReferralStats(stats);
        setWalletBalance(balance);
        setAdminSettings(settings);
      } catch (_err) {
        toast.error("Failed to load referral data.");
      } finally {
        setReferralLoading(false);
        setWalletLoading(false);
      }
    };
    void fetchReferralData();
  }, [actor]);

  const handleCopyCode = () => {
    if (!referralCode) return;
    navigator.clipboard
      .writeText(referralCode)
      .then(() => {
        toast.success("Referral code copied!");
      })
      .catch(() => {
        toast.error("Failed to copy code.");
      });
  };

  const handleWhatsAppShare = () => {
    if (!referralCode) return;
    const text = encodeURIComponent(
      `Join me on Binpur Khobor! Use my referral code ${referralCode} to sign up and earn rewards. Download now and shop, eat, and connect all in one app!`,
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  const completedReferrals = referralStats
    ? Number(referralStats.completedReferrals)
    : 0;
  const maxLimit = referralStats ? Number(referralStats.maxLimit) : 5;
  const isAdminUser = referralStats?.isAdmin || isAdmin || false;
  const referralEnabled = adminSettings?.referralEnabled !== false;
  const rewardAmount = adminSettings
    ? Number(adminSettings.referralRewardAmount)
    : 25;
  const progressPct = isAdminUser
    ? 100
    : Math.min((completedReferrals / maxLimit) * 100, 100);

  const totalBalance = walletBalance ? Number(walletBalance.totalBalance) : 0;
  const availableBalance = walletBalance
    ? Number(walletBalance.availableBalance)
    : 0;
  const pendingBalance = walletBalance
    ? Number(walletBalance.pendingBalance)
    : 0;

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

      {/* ======= REFERRAL & WALLET SECTION ======= */}
      <section
        className="px-4 py-4 border-b border-border"
        data-ocid="home.referral.section"
      >
        {!referralEnabled ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
            <Gift className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <p className="text-sm text-amber-700 font-medium">
              Referral program is currently paused.
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            {/* Invite Banner */}
            <div
              className="rounded-2xl p-4 mb-4 overflow-hidden relative"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.7 0.195 50), oklch(0.64 0.21 40), oklch(0.58 0.23 25))",
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 bg-white -translate-y-8 translate-x-8" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <Gift className="w-5 h-5 text-white" />
                  <span className="font-display font-black text-white text-base">
                    Invite &amp; Earn
                  </span>
                </div>
                <p className="text-white/90 text-xs mb-3">
                  Refer a friend who shops for &#8377;
                  {adminSettings
                    ? Number(adminSettings.minPurchaseAmount)
                    : 149}
                  + and earn &#8377;{rewardAmount} in wallet!
                </p>

                {/* Referral Code Box */}
                {referralLoading ? (
                  <div className="bg-white/20 rounded-xl p-3 mb-3 animate-pulse">
                    <div className="h-5 bg-white/30 rounded-md w-32" />
                  </div>
                ) : (
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-semibold mb-0.5">
                        Your Code
                      </p>
                      <p className="font-display font-black text-white text-xl tracking-widest">
                        {referralCode ?? "------"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="bg-white/20 hover:bg-white/30 rounded-xl p-2 transition-colors active:scale-95"
                      data-ocid="home.referral.copy_button"
                      aria-label="Copy referral code"
                    >
                      <Copy className="w-5 h-5 text-white" />
                    </button>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="flex-1 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl py-2.5 flex items-center justify-center gap-2 text-white text-xs font-bold transition-colors active:scale-95"
                    data-ocid="home.referral.share_button"
                  >
                    <Share2 className="w-4 h-4" />
                    WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="flex-1 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl py-2.5 flex items-center justify-center gap-2 text-white text-xs font-bold transition-colors active:scale-95"
                    data-ocid="home.referral.copy_link_button"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Link
                  </button>
                </div>
              </div>
            </div>

            {/* Referral Progress */}
            <div className="bg-card rounded-2xl shadow-card p-4 mb-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-amber-500" />
                  <p className="font-display font-bold text-sm text-foreground">
                    Referral Progress
                  </p>
                </div>
                {isAdminUser ? (
                  <span className="text-xs bg-amber-100 text-amber-700 font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Unlimited
                  </span>
                ) : (
                  <span className="text-xs font-bold text-amber-600">
                    {completedReferrals} / {maxLimit} done
                  </span>
                )}
              </div>
              <div className="w-full bg-amber-100 rounded-full h-2 overflow-hidden">
                <motion.div
                  className="h-2 rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(0.7 0.195 50), oklch(0.64 0.21 40))",
                  }}
                  initial={{ width: "0%" }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                {isAdminUser
                  ? "You have unlimited referral capacity"
                  : `${maxLimit - completedReferrals} more to reach maximum reward of \u20b9${rewardAmount * maxLimit}`}
              </p>
            </div>

            {/* Wallet Quick Summary */}
            <div className="bg-card rounded-2xl shadow-card p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-primary" />
                  <p className="font-display font-bold text-sm text-foreground">
                    Wallet Balance
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage("profile")}
                  className="text-xs text-primary font-semibold flex items-center gap-1"
                  data-ocid="home.wallet.profile_link"
                >
                  View Details
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {walletLoading ? (
                <div className="grid grid-cols-3 gap-2">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="bg-muted rounded-xl p-3 animate-pulse"
                    >
                      <div className="h-3 bg-muted-foreground/20 rounded mb-1.5 w-12" />
                      <div className="h-5 bg-muted-foreground/20 rounded w-16" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  <div
                    className="bg-amber-50 rounded-xl p-2.5"
                    data-ocid="home.wallet.total.card"
                  >
                    <p className="text-[10px] text-amber-600 font-semibold uppercase tracking-wide mb-0.5">
                      Total
                    </p>
                    <p className="font-display font-black text-amber-700 text-base">
                      &#8377;{totalBalance}
                    </p>
                  </div>
                  <div
                    className="bg-green-50 rounded-xl p-2.5"
                    data-ocid="home.wallet.available.card"
                  >
                    <p className="text-[10px] text-green-600 font-semibold uppercase tracking-wide mb-0.5">
                      Available
                    </p>
                    <p className="font-display font-black text-green-700 text-base">
                      &#8377;{availableBalance}
                    </p>
                  </div>
                  <div
                    className="bg-orange-50 rounded-xl p-2.5"
                    data-ocid="home.wallet.pending.card"
                  >
                    <p className="text-[10px] text-orange-600 font-semibold uppercase tracking-wide mb-0.5">
                      Pending
                    </p>
                    <p className="font-display font-black text-orange-700 text-base">
                      &#8377;{pendingBalance}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </section>

      {/* ======= FOOD SECTION PREVIEW ======= */}
      <section
        className="py-4 border-b border-border"
        data-ocid="home.food.section"
      >
        {/* Section Header */}
        <div className="flex items-center justify-between px-4 mb-3">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-rose-500" />
            <h2 className="font-display font-bold text-base text-foreground">
              Order Food
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActivePage("food")}
            className="text-rose-500 text-sm font-semibold flex items-center gap-0.5"
            data-ocid="home.food.view_all_button"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Food Category Chips */}
        <div className="flex gap-2 overflow-x-auto hide-scrollbar px-4 mb-4">
          {FOOD_CATEGORIES.map((cat, i) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActivePage("food")}
              className="flex-shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100 transition-colors active:scale-95"
              data-ocid={`home.food.category.tab.${i + 1}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured Food Items - 2 per row, max 4 */}
        <div className="grid grid-cols-2 gap-3 px-4 mb-4">
          {FEATURED_FOOD.map((item, i) => (
            <motion.div
              key={item.name}
              className="bg-card rounded-2xl overflow-hidden shadow-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.25 }}
              data-ocid={`home.food.item.${i + 1}`}
            >
              <div
                className={`w-full bg-gradient-to-br ${item.from} ${item.to} relative`}
                style={{ aspectRatio: "4/3" }}
              >
                <div
                  className={`absolute top-2 left-2 w-3 h-3 rounded-sm border-2 flex items-center justify-center ${
                    item.veg
                      ? "border-green-600 bg-white"
                      : "border-red-600 bg-white"
                  }`}
                >
                  <div
                    className={`w-1.5 h-1.5 rounded-full ${item.veg ? "bg-green-600" : "bg-red-600"}`}
                  />
                </div>
                <div className="absolute bottom-2 right-2 flex items-center gap-0.5 bg-black/50 rounded-full px-1.5 py-0.5">
                  <Clock className="w-2.5 h-2.5 text-white" />
                  <span className="text-[9px] text-white font-medium">
                    {item.time}
                  </span>
                </div>
              </div>
              <div className="p-2.5">
                <p className="font-semibold text-xs text-foreground leading-tight mb-1 line-clamp-1">
                  {item.name}
                </p>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-foreground">
                    {item.price}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActivePage("food")}
                    className="w-7 h-7 rounded-full flex items-center justify-center active:scale-95 transition-transform"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.58 0.23 25), oklch(0.5 0.22 20))",
                    }}
                    data-ocid={`home.food.add.button.${i + 1}`}
                    aria-label={`Add ${item.name} to cart`}
                  >
                    <PlusCircle className="w-4 h-4 text-white" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Preview Restaurant Cards */}
        <div className="flex gap-3 overflow-x-auto hide-scrollbar px-4 mb-4">
          {PREVIEW_RESTAURANTS.map((r, i) => (
            <button
              key={r.name}
              type="button"
              onClick={() => setActivePage("food")}
              className="flex-shrink-0 bg-card rounded-2xl shadow-card overflow-hidden flex items-center gap-0 active:scale-95 transition-transform w-44"
              data-ocid={`home.food.restaurant.item.${i + 1}`}
            >
              <div
                className={`w-14 h-14 flex-shrink-0 bg-gradient-to-br ${r.from} ${r.to} flex items-center justify-center`}
              >
                <span className="text-white font-black text-xs text-center leading-tight px-1">
                  {r.name.split(" ")[0]}
                </span>
              </div>
              <div className="flex-1 px-2.5 py-2 min-w-0">
                <p className="font-bold text-xs text-foreground leading-tight mb-0.5 truncate">
                  {r.name}
                </p>
                <p className="text-[10px] text-muted-foreground truncate">
                  {r.cuisine}
                </p>
                <div className="flex items-center gap-0.5 mt-0.5">
                  <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                  <span className="text-[10px] font-semibold text-foreground">
                    {r.rating}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* View All Restaurants Button */}
        <div className="px-4">
          <button
            type="button"
            onClick={() => setActivePage("food")}
            className="w-full rounded-xl py-2.5 text-sm font-bold text-rose-600 border border-rose-200 bg-rose-50 flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            data-ocid="home.food.view_restaurants_button"
          >
            <UtensilsCrossed className="w-4 h-4" />
            View All Restaurants
          </button>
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
