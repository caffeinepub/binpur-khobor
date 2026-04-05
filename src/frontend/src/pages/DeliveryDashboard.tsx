import type {
  DeliveryOrder,
  DeliveryOrderStatus,
  DeliveryPartner,
  DeliveryWithdrawal,
  WalletBalance,
} from "@/backend.d";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useActor } from "@/hooks/useActor";
import type { Page } from "@/types";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Clock,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Package,
  RotateCcw,
  Truck,
  Wallet,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface DeliveryDashboardProps {
  setActivePage: (page: Page) => void;
}

type ExtendedActor = {
  getMyDeliveryPartnerProfile(): Promise<DeliveryPartner | null>;
  updateDeliveryOnlineStatus(isOnline: boolean): Promise<void>;
  getAvailableDeliveryOrders(): Promise<DeliveryOrder[]>;
  getMyAssignedOrders(): Promise<DeliveryOrder[]>;
  acceptDeliveryOrder(orderId: bigint): Promise<void>;
  rejectDeliveryOrder(orderId: bigint): Promise<void>;
  updateDeliveryOrderStatus(
    orderId: bigint,
    newStatus: DeliveryOrderStatus,
  ): Promise<void>;
  getDeliveryWalletBalance(): Promise<WalletBalance>;
  requestDeliveryWithdrawal(amount: bigint, upiId: string): Promise<bigint>;
  getDeliveryWithdrawalHistory(): Promise<DeliveryWithdrawal[]>;
};

function formatTime(nano: bigint): string {
  return new Date(Number(nano) / 1_000_000).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getStatusLabel(status: DeliveryOrderStatus): string {
  if ("waitingAssignment" in status) return "Waiting";
  if ("assigned" in status) return "Assigned";
  if ("pickedUp" in status) return "Picked Up";
  if ("outForDelivery" in status) return "Out for Delivery";
  if ("delivered" in status) return "Delivered";
  if ("rejected" in status) return "Rejected";
  return "Unknown";
}

function getStatusColor(status: DeliveryOrderStatus): string {
  if ("waitingAssignment" in status) return "bg-amber-500/20 text-amber-400";
  if ("assigned" in status) return "bg-blue-500/20 text-blue-400";
  if ("pickedUp" in status) return "bg-purple-500/20 text-purple-400";
  if ("outForDelivery" in status) return "bg-orange-500/20 text-orange-400";
  if ("delivered" in status) return "bg-green-500/20 text-green-400";
  if ("rejected" in status) return "bg-red-500/20 text-red-400";
  return "bg-gray-500/20 text-gray-400";
}

function WithdrawalStatusBadge({
  status,
}: { status: DeliveryWithdrawal["status"] }) {
  if ("pending" in status)
    return <span className="text-xs text-amber-400 font-medium">Pending</span>;
  if ("approved" in status)
    return <span className="text-xs text-green-400 font-medium">Approved</span>;
  return <span className="text-xs text-red-400 font-medium">Rejected</span>;
}

export default function DeliveryDashboard({
  setActivePage,
}: DeliveryDashboardProps) {
  const { actor } = useActor();
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState<DeliveryPartner | null>(null);
  const [isOnline, setIsOnline] = useState(false);
  const [togglingOnline, setTogglingOnline] = useState(false);

  const [availableOrders, setAvailableOrders] = useState<DeliveryOrder[]>([]);
  const [assignedOrders, setAssignedOrders] = useState<DeliveryOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [actionOrderId, setActionOrderId] = useState<bigint | null>(null);

  const [wallet, setWallet] = useState<WalletBalance | null>(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [withdrawals, setWithdrawals] = useState<DeliveryWithdrawal[]>([]);
  const [withdrawalsLoading, setWithdrawalsLoading] = useState(false);

  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawUpi, setWithdrawUpi] = useState("");
  const [submittingWithdraw, setSubmittingWithdraw] = useState(false);

  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadPartner = useCallback(async () => {
    if (!actor) return;
    try {
      const p = await (
        actor as unknown as ExtendedActor
      ).getMyDeliveryPartnerProfile();
      setPartner(p ?? null);
      if (p) setIsOnline(p.isOnline);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, [actor]);

  const loadOrders = useCallback(async () => {
    if (!actor) return;
    setOrdersLoading(true);
    try {
      const [avail, assigned] = await Promise.all([
        (actor as unknown as ExtendedActor).getAvailableDeliveryOrders(),
        (actor as unknown as ExtendedActor).getMyAssignedOrders(),
      ]);
      setAvailableOrders(avail);
      setAssignedOrders(assigned);
    } catch {
      /* ignore */
    } finally {
      setOrdersLoading(false);
    }
  }, [actor]);

  const loadWallet = useCallback(async () => {
    if (!actor) return;
    setWalletLoading(true);
    try {
      const bal = await (
        actor as unknown as ExtendedActor
      ).getDeliveryWalletBalance();
      setWallet(bal);
    } catch {
      /* ignore */
    } finally {
      setWalletLoading(false);
    }
  }, [actor]);

  const loadWithdrawals = useCallback(async () => {
    if (!actor) return;
    setWithdrawalsLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).getDeliveryWithdrawalHistory();
      setWithdrawals(list);
    } catch {
      /* ignore */
    } finally {
      setWithdrawalsLoading(false);
    }
  }, [actor]);

  useEffect(() => {
    void loadPartner();
  }, [loadPartner]);

  useEffect(() => {
    if (!partner || !("approved" in partner.status)) return;
    void loadOrders();
    void loadWallet();
  }, [partner, loadOrders, loadWallet]);

  // Poll available orders every 10s when online
  useEffect(() => {
    if (isOnline && partner && "approved" in partner.status) {
      pollRef.current = setInterval(() => void loadOrders(), 10_000);
    } else {
      if (pollRef.current) clearInterval(pollRef.current);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [isOnline, partner, loadOrders]);

  const handleToggleOnline = async (val: boolean) => {
    if (!actor) return;
    setTogglingOnline(true);
    try {
      await (actor as unknown as ExtendedActor).updateDeliveryOnlineStatus(val);
      setIsOnline(val);
      toast.success(val ? "You are now Online" : "You are now Offline");
    } catch {
      toast.error("Failed to update status");
    } finally {
      setTogglingOnline(false);
    }
  };

  const handleAccept = async (orderId: bigint) => {
    if (!actor) return;
    setActionOrderId(orderId);
    try {
      await (actor as unknown as ExtendedActor).acceptDeliveryOrder(orderId);
      toast.success("Order accepted!");
      await loadOrders();
    } catch {
      toast.error("Failed to accept order");
    } finally {
      setActionOrderId(null);
    }
  };

  const handleReject = async (orderId: bigint) => {
    if (!actor) return;
    setActionOrderId(orderId);
    try {
      await (actor as unknown as ExtendedActor).rejectDeliveryOrder(orderId);
      toast.info("Order rejected");
      await loadOrders();
    } catch {
      toast.error("Failed to reject order");
    } finally {
      setActionOrderId(null);
    }
  };

  const handleUpdateStatus = async (
    orderId: bigint,
    newStatus: DeliveryOrderStatus,
  ) => {
    if (!actor) return;
    setActionOrderId(orderId);
    try {
      await (actor as unknown as ExtendedActor).updateDeliveryOrderStatus(
        orderId,
        newStatus,
      );
      toast.success("Status updated!");
      await loadOrders();
    } catch {
      toast.error("Failed to update status");
    } finally {
      setActionOrderId(null);
    }
  };

  const handleWithdraw = async () => {
    if (!actor) return;
    const amount = Number(withdrawAmount);
    if (!amount || amount < 100) {
      toast.error("Minimum withdrawal is ₹100");
      return;
    }
    if (!withdrawUpi.trim()) {
      toast.error("Enter UPI ID");
      return;
    }
    setSubmittingWithdraw(true);
    try {
      await (actor as unknown as ExtendedActor).requestDeliveryWithdrawal(
        BigInt(amount),
        withdrawUpi.trim(),
      );
      toast.success("Withdrawal request submitted!");
      setShowWithdrawModal(false);
      setWithdrawAmount("");
      setWithdrawUpi("");
      await Promise.all([loadWallet(), loadWithdrawals()]);
    } catch {
      toast.error("Failed to submit withdrawal");
    } finally {
      setSubmittingWithdraw(false);
    }
  };

  // --- Status views ---
  if (loading) {
    return (
      <div className="px-4 pt-6 space-y-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="p-2 rounded-full hover:bg-gray-800"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          <Skeleton className="h-6 w-40 bg-gray-800" />
        </div>
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-24 w-full rounded-2xl bg-gray-800" />
        ))}
      </div>
    );
  }

  if (!partner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <Truck className="w-16 h-16 text-gray-600 mb-4" />
        <h2 className="font-display font-bold text-xl text-white mb-2">
          Not Registered
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          You need to register as a delivery partner first.
        </p>
        <Button
          onClick={() => setActivePage("delivery-register")}
          className="bg-amber-500 hover:bg-amber-600 text-white"
          data-ocid="delivery.register.button"
        >
          Register Now
        </Button>
      </div>
    );
  }

  if ("pending" in partner.status) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="absolute top-4 left-4 p-2 rounded-full hover:bg-gray-800"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <Clock className="w-16 h-16 text-amber-500 mb-4" />
        <h2 className="font-display font-bold text-xl text-white mb-2">
          Application Pending
        </h2>
        <p className="text-gray-400 text-sm">
          Your application is under review. Please wait for admin approval.
        </p>
      </div>
    );
  }

  if ("rejected" in partner.status) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <XCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="font-display font-bold text-xl text-white mb-2">
          Application Rejected
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          Contact admin or re-register with correct documents.
        </p>
        <Button
          onClick={() => setActivePage("delivery-register")}
          className="bg-amber-500 hover:bg-amber-600 text-white"
        >
          Re-Register
        </Button>
      </div>
    );
  }

  if ("suspended" in partner.status) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center">
        <AlertTriangle className="w-16 h-16 text-gray-500 mb-4" />
        <h2 className="font-display font-bold text-xl text-white mb-2">
          Account Suspended
        </h2>
        <p className="text-gray-400 text-sm">Contact support for assistance.</p>
      </div>
    );
  }

  // Approved dashboard
  const deliveredOrders = assignedOrders.filter((o) => "delivered" in o.status);
  const activeOrders = assignedOrders.filter(
    (o) => !("delivered" in o.status) && !("rejected" in o.status),
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-6"
    >
      {/* Header */}
      <div className="sticky top-0 bg-gray-950/95 backdrop-blur z-10 flex items-center gap-3 px-4 py-3 border-b border-gray-800">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="p-2 -ml-2 rounded-full hover:bg-gray-800 transition-colors"
          data-ocid="delivery.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <Truck className="w-5 h-5 text-amber-500" />
        <div className="flex-1">
          <h1 className="font-display font-bold text-lg text-white">
            Delivery Dashboard
          </h1>
          <p className="text-xs text-gray-500">{partner.fullName}</p>
        </div>
        <div
          className={`w-2.5 h-2.5 rounded-full ${isOnline ? "bg-green-400" : "bg-gray-600"}`}
        />
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <div className="overflow-x-auto hide-scrollbar mx-4 mt-3">
          <TabsList className="flex gap-0.5 bg-gray-900 rounded-xl p-1 w-max min-w-full">
            {["overview", "earnings", "history"].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="capitalize text-xs py-1.5 px-4 rounded-lg flex-shrink-0 data-[state=active]:bg-amber-500 data-[state=active]:text-white text-gray-400"
                data-ocid={`delivery.${tab}.tab`}
              >
                {tab === "overview"
                  ? "Overview"
                  : tab === "earnings"
                    ? "Earnings"
                    : "History"}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Overview Tab */}
        <TabsContent value="overview" className="px-4 pt-4 space-y-4">
          {/* Online Toggle */}
          <div
            className="bg-gray-900 rounded-2xl border border-gray-800 p-4 flex items-center justify-between"
            data-ocid="delivery.online.toggle"
          >
            <div>
              <p className="font-display font-bold text-base text-white">
                {isOnline ? "You're Online" : "You're Offline"}
              </p>
              <p
                className={`text-sm mt-0.5 ${isOnline ? "text-green-400" : "text-gray-500"}`}
              >
                {isOnline
                  ? "Ready to receive orders"
                  : "Go online to start delivering"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {togglingOnline && (
                <Loader2 className="w-4 h-4 text-amber-500 animate-spin" />
              )}
              <Switch
                checked={isOnline}
                onCheckedChange={handleToggleOnline}
                disabled={togglingOnline}
                data-ocid="delivery.status.switch"
              />
            </div>
          </div>

          {/* Long distance notice */}
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-300 leading-relaxed">
              For orders between 10–20 KM, delivery charge may be ₹50. You may
              decline if customer doesn't agree.
            </p>
          </div>

          {/* Available Orders */}
          {isOnline && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-500" />
                  <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                    Available Orders
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void loadOrders()}
                  className="p-1.5 rounded-full hover:bg-gray-800 transition-colors"
                  data-ocid="delivery.orders.refresh.button"
                >
                  {ordersLoading ? (
                    <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                  ) : (
                    <RotateCcw className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>

              {ordersLoading && availableOrders.length === 0 ? (
                <div className="space-y-3">
                  {[1, 2].map((n) => (
                    <Skeleton
                      key={n}
                      className="h-28 rounded-2xl bg-gray-800"
                    />
                  ))}
                </div>
              ) : availableOrders.length === 0 ? (
                <div
                  className="bg-gray-900 rounded-2xl border border-gray-800 p-6 text-center"
                  data-ocid="delivery.available.empty_state"
                >
                  <Package className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">
                    No available orders right now
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Auto-refreshes every 10 seconds
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {availableOrders.map((order, i) => (
                    <motion.div
                      key={order.id.toString()}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-gray-900 rounded-2xl border border-amber-500/20 p-4"
                      data-ocid={`delivery.available.item.${i + 1}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">
                          NEW ORDER
                        </span>
                        <span className="text-sm font-bold text-green-400">
                          +₹{Number(order.partnerEarnings)}
                        </span>
                      </div>
                      <div className="space-y-2 mb-3">
                        <div className="flex items-start gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                          <p className="text-xs text-gray-400">
                            {order.pickupAddress}
                          </p>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                          <p className="text-xs text-gray-400">
                            {order.deliveryAddress}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleAccept(order.id)}
                          disabled={actionOrderId === order.id}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs font-bold rounded-xl"
                          data-ocid={`delivery.accept.button.${i + 1}`}
                        >
                          {actionOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            "Accept"
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(order.id)}
                          disabled={actionOrderId === order.id}
                          className="flex-1 border-gray-700 text-gray-400 text-xs font-bold rounded-xl"
                          data-ocid={`delivery.reject.button.${i + 1}`}
                        >
                          Decline
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* My Active Orders */}
          {activeOrders.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Navigation className="w-4 h-4 text-amber-500" />
                <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                  My Active Orders
                </h2>
              </div>
              <div className="space-y-3">
                {activeOrders.map((order, i) => (
                  <div
                    key={order.id.toString()}
                    className="bg-gray-900 rounded-2xl border border-gray-800 p-4"
                    data-ocid={`delivery.active.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-medium text-gray-500">
                        #{order.orderId}
                      </span>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${getStatusColor(order.status)}`}
                      >
                        {getStatusLabel(order.status)}
                      </span>
                    </div>
                    <div className="space-y-2 mb-3">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                        <p className="text-xs text-gray-400">
                          {order.pickupAddress}
                        </p>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-gray-400">
                          {order.deliveryAddress}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {"assigned" in order.status && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleUpdateStatus(order.id, { pickedUp: null })
                          }
                          disabled={actionOrderId === order.id}
                          className="flex-1 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded-xl"
                          data-ocid={`delivery.pickedup.button.${i + 1}`}
                        >
                          {actionOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            "Picked Up"
                          )}
                        </Button>
                      )}
                      {"pickedUp" in order.status && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleUpdateStatus(order.id, {
                              outForDelivery: null,
                            })
                          }
                          disabled={actionOrderId === order.id}
                          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white text-xs rounded-xl"
                          data-ocid={`delivery.outfordelivery.button.${i + 1}`}
                        >
                          {actionOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            "Out for Delivery"
                          )}
                        </Button>
                      )}
                      {"outForDelivery" in order.status && (
                        <Button
                          size="sm"
                          onClick={() =>
                            handleUpdateStatus(order.id, { delivered: null })
                          }
                          disabled={actionOrderId === order.id}
                          className="flex-1 bg-green-500 hover:bg-green-600 text-white text-xs rounded-xl"
                          data-ocid={`delivery.delivered.button.${i + 1}`}
                        >
                          {actionOrderId === order.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            "Mark Delivered"
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        {/* Earnings Tab */}
        <TabsContent value="earnings" className="px-4 pt-4 space-y-4">
          {walletLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-28 rounded-2xl bg-gray-800" />
              <Skeleton className="h-12 rounded-xl bg-gray-800" />
            </div>
          ) : (
            <>
              <div
                className="bg-gradient-to-br from-amber-600 to-orange-700 rounded-2xl p-5"
                data-ocid="delivery.wallet.card"
              >
                <Wallet className="w-7 h-7 text-white/80 mb-3" />
                <p className="text-white/70 text-xs mb-1">Available Balance</p>
                <p className="font-display font-black text-3xl text-white">
                  ₹{wallet ? Number(wallet.availableBalance) : 0}
                </p>
                {wallet && Number(wallet.pendingBalance) > 0 && (
                  <p className="text-white/60 text-xs mt-1.5">
                    ₹{Number(wallet.pendingBalance)} pending
                  </p>
                )}
              </div>

              <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                <p className="text-xs text-gray-500 font-medium mb-1">
                  Total Earned
                </p>
                <p className="font-display font-bold text-xl text-white">
                  ₹{wallet ? Number(wallet.totalBalance) : 0}
                </p>
              </div>

              <div className="bg-gray-900 rounded-xl border border-amber-500/20 p-3 flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-amber-500" />
                <p className="text-xs text-gray-400">
                  Minimum withdrawal amount is{" "}
                  <span className="text-white font-semibold">₹100</span>
                </p>
              </div>

              <Button
                onClick={() => setShowWithdrawModal(true)}
                className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl py-5"
                data-ocid="delivery.withdraw.button"
              >
                Request Withdrawal
              </Button>
            </>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="px-4 pt-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                Delivered Orders
              </h2>
            </div>
            {deliveredOrders.length === 0 ? (
              <div
                className="bg-gray-900 rounded-2xl border border-gray-800 p-5 text-center"
                data-ocid="delivery.history.empty_state"
              >
                <p className="text-sm text-gray-500">No deliveries yet</p>
              </div>
            ) : (
              <div className="space-y-2">
                {deliveredOrders.map((order, i) => (
                  <div
                    key={order.id.toString()}
                    className="bg-gray-900 rounded-xl border border-gray-800 p-3.5 flex items-center gap-3"
                    data-ocid={`delivery.history.item.${i + 1}`}
                  >
                    <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        #{order.orderId}
                      </p>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {order.deliveredAt ? formatTime(order.deliveredAt) : ""}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-green-400">
                      +₹{Number(order.partnerEarnings)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Withdrawal History */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <IndianRupee className="w-4 h-4 text-amber-500" />
                <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                  Withdrawal History
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void loadWithdrawals()}
                className="text-xs text-amber-400 font-semibold"
                data-ocid="delivery.withdrawals.refresh.button"
              >
                Refresh
              </button>
            </div>
            {withdrawalsLoading ? (
              <div className="space-y-2">
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-16 rounded-xl bg-gray-800" />
                ))}
              </div>
            ) : withdrawals.length === 0 ? (
              <div
                className="bg-gray-900 rounded-2xl border border-gray-800 p-5 text-center"
                data-ocid="delivery.withdrawals.empty_state"
              >
                <p className="text-sm text-gray-500">
                  No withdrawal requests yet
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {withdrawals.map((w, i) => (
                  <div
                    key={w.id.toString()}
                    className="bg-gray-900 rounded-xl border border-gray-800 p-3.5 flex items-center justify-between"
                    data-ocid={`delivery.withdrawal.item.${i + 1}`}
                  >
                    <div>
                      <p className="text-sm font-bold text-white">
                        ₹{Number(w.amount)}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {w.upiId} · {formatTime(w.createdAt)}
                      </p>
                    </div>
                    <WithdrawalStatusBadge status={w.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Withdrawal Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-end justify-center"
            onClick={(e) =>
              e.target === e.currentTarget && setShowWithdrawModal(false)
            }
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-gray-900 rounded-t-3xl border-t border-gray-700 p-6 w-full max-w-[430px]"
              data-ocid="delivery.withdraw.modal"
            >
              <h3 className="font-display font-bold text-lg text-white mb-4">
                Request Withdrawal
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
                    Amount (₹)
                  </Label>
                  <Input
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    type="number"
                    inputMode="numeric"
                    placeholder="Min ₹100"
                    className="bg-gray-800 border-gray-700 text-white"
                    data-ocid="delivery.withdraw.amount.input"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 block">
                    UPI ID
                  </Label>
                  <Input
                    value={withdrawUpi}
                    onChange={(e) => setWithdrawUpi(e.target.value)}
                    placeholder="yourname@upi"
                    className="bg-gray-800 border-gray-700 text-white"
                    data-ocid="delivery.withdraw.upi.input"
                  />
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setShowWithdrawModal(false)}
                    className="flex-1 border-gray-700 text-gray-400 rounded-xl"
                    data-ocid="delivery.withdraw.cancel_button"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleWithdraw}
                    disabled={submittingWithdraw}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl"
                    data-ocid="delivery.withdraw.submit_button"
                  >
                    {submittingWithdraw ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Submit"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
