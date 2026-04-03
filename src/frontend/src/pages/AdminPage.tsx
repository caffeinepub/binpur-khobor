import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Page } from "@/types";
import {
  ArrowLeft,
  BarChart3,
  CreditCard,
  Package,
  Settings,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";

interface AdminPageProps {
  setActivePage: (page: Page) => void;
}

const USERS = [
  {
    name: "Rahul Sharma",
    handle: "@rahul_binpur",
    status: "Active",
    role: "User",
  },
  { name: "Priya Das", handle: "@priya_das", status: "Active", role: "Seller" },
  {
    name: "Amit Kumar",
    handle: "@amit_kumar",
    status: "Inactive",
    role: "User",
  },
  {
    name: "Sneha Roy",
    handle: "@sneha_roy",
    status: "Active",
    role: "Delivery",
  },
];

const SELLERS = [
  {
    name: "Binpur Electronics",
    products: 45,
    revenue: "\u20b984,500",
    status: "Verified",
  },
  {
    name: "Fashion Hub BK",
    products: 120,
    revenue: "\u20b952,300",
    status: "Verified",
  },
  {
    name: "Fresh Organic Store",
    products: 30,
    revenue: "\u20b928,700",
    status: "Pending",
  },
];

const ORDERS = [
  {
    id: "BK001",
    customer: "Rahul Sharma",
    item: "Wireless Earbuds",
    amount: "\u20b91,299",
    status: "Delivered",
  },
  {
    id: "BK002",
    customer: "Priya Das",
    item: "Chicken Biryani",
    amount: "\u20b9360",
    status: "In Transit",
  },
  {
    id: "BK003",
    customer: "Amit Kumar",
    item: "Cotton Kurta",
    amount: "\u20b9649",
    status: "Processing",
  },
  {
    id: "BK004",
    customer: "Sneha Roy",
    item: "Vitamin Serum",
    amount: "\u20b9499",
    status: "Delivered",
  },
  {
    id: "BK005",
    customer: "Riya Sen",
    item: "Cricket Bat",
    amount: "\u20b91,899",
    status: "Confirmed",
  },
];

const PAYMENTS = [
  {
    id: "QR001",
    payer: "Amit Kumar",
    amount: "\u20b9500",
    time: "Today, 9:30 AM",
    type: "QR",
  },
  {
    id: "QR002",
    payer: "Sneha Roy",
    amount: "\u20b91,200",
    time: "Today, 11:15 AM",
    type: "QR",
  },
  {
    id: "TXN003",
    payer: "Riya Sen",
    amount: "\u20b9350",
    time: "Yesterday, 3:45 PM",
    type: "UPI",
  },
  {
    id: "TXN004",
    payer: "Rahul Sharma",
    amount: "\u20b92,100",
    time: "Yesterday, 7:20 PM",
    type: "Card",
  },
];

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-100 text-green-700",
  Inactive: "bg-gray-100 text-gray-600",
  Verified: "bg-blue-100 text-blue-700",
  Pending: "bg-amber-100 text-amber-700",
  Delivered: "bg-green-100 text-green-700",
  "In Transit": "bg-blue-100 text-blue-700",
  Processing: "bg-amber-100 text-amber-700",
  Confirmed: "bg-purple-100 text-purple-700",
  Seller: "bg-orange-100 text-orange-700",
  User: "bg-gray-100 text-gray-600",
  Delivery: "bg-teal-100 text-teal-700",
};

export default function AdminPage({ setActivePage }: AdminPageProps) {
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
          data-ocid="admin.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <Settings className="w-5 h-5 text-primary" />
        <h1 className="font-display font-bold text-xl text-foreground">
          Admin Panel
        </h1>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-5 mx-4 mt-3 mb-0 h-auto gap-0.5 bg-muted rounded-xl p-1">
          <TabsTrigger
            value="overview"
            className="text-[11px] py-1.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white"
            data-ocid="admin.overview.tab"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger
            value="users"
            className="text-[11px] py-1.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white"
            data-ocid="admin.users.tab"
          >
            Users
          </TabsTrigger>
          <TabsTrigger
            value="sellers"
            className="text-[11px] py-1.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white"
            data-ocid="admin.sellers.tab"
          >
            Sellers
          </TabsTrigger>
          <TabsTrigger
            value="orders"
            className="text-[11px] py-1.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white"
            data-ocid="admin.orders.tab"
          >
            Orders
          </TabsTrigger>
          <TabsTrigger
            value="payments"
            className="text-[11px] py-1.5 rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white"
            data-ocid="admin.payments.tab"
          >
            Pay
          </TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="px-4 pt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div
              className="bg-card rounded-2xl shadow-card p-4"
              data-ocid="admin.stats.card.1"
            >
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-blue-600" />
                <p className="text-xs text-muted-foreground">Total Users</p>
              </div>
              <p className="font-black font-display text-2xl text-foreground">
                12,847
              </p>
              <p className="text-xs text-green-600 font-semibold mt-1">
                +8.3% this week
              </p>
            </div>
            <div
              className="bg-card rounded-2xl shadow-card p-4"
              data-ocid="admin.stats.card.2"
            >
              <div className="flex items-center gap-2 mb-2">
                <ShoppingBag className="w-4 h-4 text-primary" />
                <p className="text-xs text-muted-foreground">Active Sellers</p>
              </div>
              <p className="font-black font-display text-2xl text-foreground">
                284
              </p>
              <p className="text-xs text-green-600 font-semibold mt-1">
                +12 this week
              </p>
            </div>
            <div
              className="bg-card rounded-2xl shadow-card p-4"
              data-ocid="admin.stats.card.3"
            >
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-amber-600" />
                <p className="text-xs text-muted-foreground">Today Orders</p>
              </div>
              <p className="font-black font-display text-2xl text-foreground">
                1,423
              </p>
              <p className="text-xs text-green-600 font-semibold mt-1">
                +156 vs yesterday
              </p>
            </div>
            <div
              className="bg-card rounded-2xl shadow-card p-4"
              data-ocid="admin.stats.card.4"
            >
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <p className="text-xs text-muted-foreground">Revenue</p>
              </div>
              <p className="font-black font-display text-xl text-foreground">
                \u20b93.2L
              </p>
              <p className="text-xs text-green-600 font-semibold mt-1">
                +24% this month
              </p>
            </div>
          </div>
          <div className="bg-card rounded-2xl shadow-card p-4">
            <p className="font-display font-bold text-sm mb-3">Quick Actions</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-blue-50 rounded-xl active:scale-95 transition-transform"
                data-ocid="admin.primary_button"
              >
                <Users className="w-5 h-5 text-blue-600" />
                <span className="text-[10px] font-semibold text-blue-700">
                  Add User
                </span>
              </button>
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-orange-50 rounded-xl active:scale-95 transition-transform"
                data-ocid="admin.secondary_button"
              >
                <ShoppingBag className="w-5 h-5 text-primary" />
                <span className="text-[10px] font-semibold text-primary">
                  Add Product
                </span>
              </button>
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-green-50 rounded-xl active:scale-95 transition-transform"
                data-ocid="admin.save_button"
              >
                <BarChart3 className="w-5 h-5 text-green-600" />
                <span className="text-[10px] font-semibold text-green-700">
                  Reports
                </span>
              </button>
            </div>
          </div>
        </TabsContent>

        {/* Users */}
        <TabsContent value="users" className="px-4 pt-4">
          <div className="space-y-2.5">
            {USERS.map((user, i) => (
              <div
                key={user.handle}
                className="bg-card rounded-xl shadow-card p-3.5 flex items-center gap-3"
                data-ocid={`admin.users.row.${i + 1}`}
              >
                <div className="w-10 h-10 gradient-orange rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-white font-bold text-sm">
                    {user.name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-muted-foreground">{user.handle}</p>
                </div>
                <div className="flex flex-col gap-1 items-end flex-shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[user.status] ?? "bg-gray-100 text-gray-600"}`}
                  >
                    {user.status}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[user.role] ?? "bg-gray-100 text-gray-600"}`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Sellers */}
        <TabsContent value="sellers" className="px-4 pt-4">
          <div className="space-y-3">
            {SELLERS.map((seller, i) => (
              <div
                key={seller.name}
                className="bg-card rounded-2xl shadow-card p-4"
                data-ocid={`admin.sellers.row.${i + 1}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="font-bold text-sm text-foreground">
                    {seller.name}
                  </p>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[seller.status] ?? "bg-gray-100 text-gray-600"}`}
                  >
                    {seller.status}
                  </span>
                </div>
                <div className="flex gap-6">
                  <div>
                    <p className="text-xs text-muted-foreground">Products</p>
                    <p className="font-bold text-sm text-foreground">
                      {seller.products}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Revenue</p>
                    <p className="font-bold text-sm text-green-600">
                      {seller.revenue}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Orders */}
        <TabsContent value="orders" className="px-4 pt-4">
          <div className="space-y-2.5">
            {ORDERS.map((order, i) => (
              <div
                key={order.id}
                className="bg-card rounded-xl shadow-card p-3.5"
                data-ocid={`admin.orders.row.${i + 1}`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <p className="font-bold text-sm text-foreground">
                    #{order.id}
                  </p>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"}`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {order.customer} \u00b7 {order.item}
                </p>
                <p className="font-bold text-sm text-foreground mt-1">
                  {order.amount}
                </p>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Payments */}
        <TabsContent value="payments" className="px-4 pt-4">
          <div className="bg-card rounded-2xl shadow-card p-4 mb-4">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="w-5 h-5 text-primary" />
              <p className="font-display font-bold text-base">
                Today&apos;s Revenue
              </p>
            </div>
            <p className="font-black font-display text-2xl text-foreground">
              \u20b915,840
            </p>
            <p className="text-xs text-green-600 font-semibold">
              42 transactions
            </p>
          </div>
          <div className="space-y-2.5">
            {PAYMENTS.map((payment, i) => (
              <div
                key={payment.id}
                className="bg-card rounded-xl shadow-card p-3.5 flex items-center gap-3"
                data-ocid={`admin.payments.row.${i + 1}`}
              >
                <div className="w-9 h-9 gradient-orange rounded-full flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">
                    {payment.payer}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {payment.time}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm text-green-600">
                    {payment.amount}
                  </p>
                  <span className="text-[10px] text-muted-foreground">
                    {payment.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
