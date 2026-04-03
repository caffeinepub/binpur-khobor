import type { Page } from "@/types";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Package,
  RotateCcw,
  Truck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

interface OrdersPageProps {
  setActivePage: (page: Page) => void;
}

interface Order {
  id: string;
  status: string;
  date: string;
  item: string;
  qty: number;
  total: string;
  icon: LucideIcon;
  statusColor: string;
  delivered: boolean;
}

const ORDERS: Order[] = [
  {
    id: "BK2024001",
    status: "Delivered",
    date: "28 Mar 2026",
    item: "Wireless Earbuds Pro",
    qty: 1,
    total: "\u20b91,299",
    icon: CheckCircle2,
    statusColor: "bg-green-100 text-green-700",
    delivered: true,
  },
  {
    id: "BK2024002",
    status: "In Transit",
    date: "30 Mar 2026",
    item: "Chicken Biryani \u00d7 2",
    qty: 2,
    total: "\u20b9360",
    icon: Truck,
    statusColor: "bg-blue-100 text-blue-700",
    delivered: false,
  },
  {
    id: "BK2024003",
    status: "Processing",
    date: "31 Mar 2026",
    item: "Cotton Kurta Set",
    qty: 1,
    total: "\u20b9649",
    icon: Clock,
    statusColor: "bg-amber-100 text-amber-700",
    delivered: false,
  },
  {
    id: "BK2024004",
    status: "Delivered",
    date: "25 Mar 2026",
    item: "Vitamin C Glow Serum",
    qty: 1,
    total: "\u20b9499",
    icon: CheckCircle2,
    statusColor: "bg-green-100 text-green-700",
    delivered: true,
  },
];

export default function OrdersPage({ setActivePage }: OrdersPageProps) {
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
          onClick={() => setActivePage("profile")}
          className="p-2 -ml-2 rounded-full hover:bg-muted transition-colors"
          aria-label="Go back"
          data-ocid="orders.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <h1 className="font-display font-bold text-xl text-foreground">
          My Orders
        </h1>
      </div>

      <div className="px-4 pt-4 space-y-3">
        {ORDERS.map((order, i) => {
          const Icon = order.icon;
          return (
            <motion.div
              key={order.id}
              className="bg-card rounded-2xl shadow-card overflow-hidden"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.2 }}
              data-ocid={`orders.item.${i + 1}`}
            >
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-bold text-sm text-foreground">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {order.date}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${order.statusColor}`}
                  >
                    <Icon className="w-3 h-3" />
                    {order.status}
                  </span>
                </div>
                <div className="flex items-center gap-3 py-3 border-t border-b border-border/50">
                  <div className="w-12 h-12 gradient-orange rounded-xl flex items-center justify-center flex-shrink-0">
                    <Package className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {order.item}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Qty: {order.qty}
                    </p>
                  </div>
                  <p className="font-bold text-sm text-foreground">
                    {order.total}
                  </p>
                </div>
                <div className="flex gap-2 mt-3">
                  {!order.delivered ? (
                    <button
                      type="button"
                      className="flex-1 gradient-orange text-white font-bold py-2 rounded-xl text-xs active:scale-95 transition-transform"
                      data-ocid={`orders.track.button.${i + 1}`}
                    >
                      Track Order
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="flex-1 border-2 border-primary text-primary font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1 active:scale-95 transition-transform"
                      data-ocid={`orders.track.button.${i + 1}`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reorder
                    </button>
                  )}
                  <button
                    type="button"
                    className="flex-1 bg-muted text-muted-foreground font-bold py-2 rounded-xl text-xs"
                    data-ocid={`orders.secondary_button.${i + 1}`}
                  >
                    Get Help
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
