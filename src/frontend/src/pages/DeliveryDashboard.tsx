import { Switch } from "@/components/ui/switch";
import type { Page } from "@/types";
import {
  ArrowLeft,
  CheckCircle,
  IndianRupee,
  MapPin,
  Navigation,
  Star,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface DeliveryDashboardProps {
  setActivePage: (page: Page) => void;
}

const RECENT_DELIVERIES = [
  {
    from: "Binpur Market",
    to: "Hata Road, Ward 5",
    amount: "\u20b980",
    time: "45 min ago",
  },
  {
    from: "Railway Station",
    to: "Civil Lines, Sector 2",
    amount: "\u20b9120",
    time: "2h ago",
  },
  {
    from: "Bus Stand",
    to: "New Market Area",
    amount: "\u20b960",
    time: "3h ago",
  },
];

export default function DeliveryDashboard({
  setActivePage,
}: DeliveryDashboardProps) {
  const [isOnline, setIsOnline] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="pb-6"
    >
      <div className="sticky top-0 bg-card z-10 flex items-center gap-3 px-4 py-3 border-b border-border">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="p-2 -ml-2 rounded-full hover:bg-muted transition-colors"
          aria-label="Go back"
          data-ocid="delivery.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="flex-1">
          <h1 className="font-display font-bold text-xl text-foreground">
            Delivery Partner
          </h1>
          <p className="text-xs text-muted-foreground">
            Binpur Khobor Delivery
          </p>
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Online Toggle */}
        <div
          className="bg-card rounded-2xl shadow-card p-4 flex items-center justify-between"
          data-ocid="delivery.toggle"
        >
          <div>
            <p className="font-display font-bold text-base text-foreground">
              {isOnline ? "You're Online" : "You're Offline"}
            </p>
            <p
              className={`text-sm mt-0.5 ${isOnline ? "text-green-600" : "text-muted-foreground"}`}
            >
              {isOnline
                ? "Ready to receive orders"
                : "Go online to start delivering"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={`w-2.5 h-2.5 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-400"}`}
            />
            <Switch
              checked={isOnline}
              onCheckedChange={(val) => {
                setIsOnline(val);
                toast.success(
                  val ? "You're now online!" : "You're now offline",
                );
              }}
              data-ocid="delivery.switch"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <motion.div
            className="bg-card rounded-2xl shadow-card p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            data-ocid="delivery.stats.card.1"
          >
            <Navigation className="w-6 h-6 text-primary mx-auto mb-1.5" />
            <p className="font-black font-display text-xl text-foreground">8</p>
            <p className="text-[10px] text-muted-foreground font-medium leading-tight">
              Today&apos;s Deliveries
            </p>
          </motion.div>
          <motion.div
            className="bg-card rounded-2xl shadow-card p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            data-ocid="delivery.stats.card.2"
          >
            <IndianRupee className="w-6 h-6 text-green-600 mx-auto mb-1.5" />
            <p className="font-black font-display text-xl text-foreground">
              \u20b9640
            </p>
            <p className="text-[10px] text-muted-foreground font-medium leading-tight">
              Today&apos;s Earnings
            </p>
          </motion.div>
          <motion.div
            className="bg-card rounded-2xl shadow-card p-4 text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            data-ocid="delivery.stats.card.3"
          >
            <Star className="w-6 h-6 text-amber-500 mx-auto mb-1.5" />
            <p className="font-black font-display text-xl text-foreground">
              4.8
            </p>
            <p className="text-[10px] text-muted-foreground font-medium leading-tight">
              Partner Rating
            </p>
          </motion.div>
        </div>

        {/* Active Order */}
        {isOnline && (
          <motion.div
            className="bg-card rounded-2xl shadow-card p-4 border-l-4 border-primary"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="delivery.active.card"
          >
            <div className="flex items-center justify-between mb-3">
              <p className="font-display font-bold text-base text-foreground">
                Active Order
              </p>
              <span className="text-xs gradient-orange text-white font-bold px-2.5 py-1 rounded-full">
                New
              </span>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Pickup
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Binpur Market, Main Road
                  </p>
                </div>
              </div>
              <div className="ml-2.5 border-l-2 border-dashed border-border h-4" />
              <div className="flex items-start gap-2.5">
                <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-3 h-3 text-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    Delivery
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Civil Lines, Sector 4
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Distance:{" "}
                <span className="font-bold text-foreground">2.4 km</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Earn: <span className="font-bold text-green-600">\u20b995</span>
              </p>
            </div>
            <button
              type="button"
              className="w-full gradient-orange text-white font-bold py-3 rounded-xl mt-3 active:scale-95 transition-transform"
              onClick={() => toast.success("Order accepted! Start navigation.")}
              data-ocid="delivery.primary_button"
            >
              Accept Order
            </button>
          </motion.div>
        )}

        {/* Recent Deliveries */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-base text-foreground">
              Recent Deliveries
            </h2>
          </div>
          <div className="space-y-2.5">
            {RECENT_DELIVERIES.map((d, i) => (
              <div
                key={d.from}
                className="bg-card rounded-xl shadow-card p-3.5 flex items-center gap-3"
                data-ocid={`delivery.recent.item.${i + 1}`}
              >
                <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">
                    {d.from} \u2192 {d.to}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {d.time}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm text-green-600">{d.amount}</p>
                  <p className="text-[10px] text-green-600">Completed</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
