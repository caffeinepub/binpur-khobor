import type {
  DeliveryOrder,
  DeliveryPartner,
  DeliverySettings,
  DeliveryWithdrawal,
  Reel,
} from "@/backend.d";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useActor } from "@/hooks/useActor";
import type { Page } from "@/types";
import type { Principal } from "@icp-sdk/core/principal";
import {
  ArrowLeft,
  BarChart3,
  CheckCircle,
  CreditCard,
  Film,
  Loader2,
  MessageCircle,
  Package,
  Send,
  Settings,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface AdminPageProps {
  setActivePage: (page: Page) => void;
}

const STATUS_COLORS: Record<string, string> = {
  Active: "bg-green-100 text-green-700",
  Inactive: "bg-gray-100 text-gray-600",
  Verified: "bg-blue-100 text-blue-700",
  Pending: "bg-amber-100 text-amber-700",
  Delivered: "bg-green-100 text-green-700",
  "In Transit": "bg-blue-100 text-blue-700",
  User: "bg-gray-100 text-gray-600",
  Seller: "bg-purple-100 text-purple-700",
  Delivery: "bg-orange-100 text-orange-700",
};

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
    status: "Pending",
  },
];

const PAYMENTS = [
  {
    id: "PAY001",
    payer: "Rahul Sharma",
    amount: "\u20b91,299",
    time: "2h ago",
    type: "Order",
  },
  {
    id: "PAY002",
    payer: "Priya Das",
    amount: "\u20b9360",
    time: "4h ago",
    type: "Food",
  },
  {
    id: "PAY003",
    payer: "Sneha Roy",
    amount: "\u20b9489",
    time: "5h ago",
    type: "Grocery",
  },
];

interface AdminSettings {
  referralRewardAmount: bigint;
  minPurchaseAmount: bigint;
  maxReferralLimit: bigint;
  minWithdrawalAmount: bigint;
  referralEnabled: boolean;
}

interface WithdrawalRequest {
  id: bigint;
  userId: { toString(): string };
  amount: bigint;
  upiId: string;
  status: { pending: null } | { approved: null } | { rejected: null };
  createdAt: bigint;
}

interface ChatMessage {
  id: bigint;
  senderId: { toString(): string };
  recipientId: { toString(): string };
  text: string;
  imageUrl: string;
  voiceUrl: string;
  timestamp: bigint;
  isRead: boolean;
  isDeleted: boolean;
}

type ExtendedActor = {
  getAdminSettings(): Promise<AdminSettings>;
  updateAdminSettings(settings: AdminSettings): Promise<void>;
  getPendingWithdrawals(): Promise<Array<WithdrawalRequest>>;
  adminApproveWithdrawal(requestId: bigint): Promise<void>;
  adminRejectWithdrawal(requestId: bigint): Promise<void>;
  adminGetSupportChatUsers(): Promise<Array<Principal>>;
  adminGetSupportChat(userId: Principal): Promise<Array<ChatMessage>>;
  sendChatMessage(
    recipientId: Principal,
    text: string,
    imageUrl: string,
    voiceUrl: string,
  ): Promise<bigint>;
  getUserProfile(user: Principal): Promise<{ name: string } | null>;
  // Delivery
  adminGetDeliveryPartners(): Promise<Array<DeliveryPartner>>;
  adminApproveDeliveryPartner(partnerId: bigint): Promise<void>;
  adminRejectDeliveryPartner(partnerId: bigint): Promise<void>;
  adminSuspendDeliveryPartner(partnerId: bigint): Promise<void>;
  adminGetDeliveryOrders(): Promise<Array<DeliveryOrder>>;
  adminAssignDeliveryOrder(
    orderId: bigint,
    partnerId: Principal,
  ): Promise<void>;
  adminGetDeliveryWithdrawals(): Promise<Array<DeliveryWithdrawal>>;
  adminApproveDeliveryWithdrawal(wid: bigint): Promise<void>;
  adminRejectDeliveryWithdrawal(wid: bigint): Promise<void>;
  getDeliverySettings(): Promise<DeliverySettings>;
  adminUpdateDeliverySettings(settings: DeliverySettings): Promise<void>;
  // Reels
  adminGetPendingReels(): Promise<Array<Reel>>;
  adminApproveReel(reelId: bigint): Promise<void>;
  adminRejectReel(reelId: bigint): Promise<void>;
  adminDeleteReel(reelId: bigint): Promise<void>;
  getApprovedReels(): Promise<Array<Reel>>;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatTime(nanoTs: bigint): string {
  const ms = Number(nanoTs) / 1_000_000;
  return new Date(ms).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function getPartnerStatusBadge(status: DeliveryPartner["status"]) {
  if ("approved" in status)
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
        Approved
      </span>
    );
  if ("pending" in status)
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
        Pending
      </span>
    );
  if ("rejected" in status)
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
        Rejected
      </span>
    );
  if ("suspended" in status)
    return (
      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-600">
        Suspended
      </span>
    );
  return null;
}

export default function AdminPage({ setActivePage }: AdminPageProps) {
  const { actor } = useActor();

  // Settings state
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [settingsForm, setSettingsForm] = useState({
    referralRewardAmount: "25",
    minPurchaseAmount: "149",
    maxReferralLimit: "5",
    minWithdrawalAmount: "100",
    referralEnabled: true,
  });

  // Withdrawals state
  const [pendingWithdrawals, setPendingWithdrawals] = useState<
    WithdrawalRequest[]
  >([]);
  const [withdrawalsLoading, setWithdrawalsLoading] = useState(false);
  const [processingId, setProcessingId] = useState<bigint | null>(null);

  // Support chat state
  const [chatUsers, setChatUsers] = useState<Principal[]>([]);
  const [chatUsersLoading, setChatUsersLoading] = useState(false);
  const [chatUserNames, setChatUserNames] = useState<Record<string, string>>(
    {},
  );
  const [selectedChatUser, setSelectedChatUser] = useState<Principal | null>(
    null,
  );
  const [supportMessages, setSupportMessages] = useState<ChatMessage[]>([]);
  const [supportMessagesLoading, setSupportMessagesLoading] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Delivery state
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>(
    [],
  );
  const [deliveryPartnersLoading, setDeliveryPartnersLoading] = useState(false);
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>([]);
  const [deliveryOrdersLoading, setDeliveryOrdersLoading] = useState(false);
  const [deliveryWithdrawals, setDeliveryWithdrawals] = useState<
    DeliveryWithdrawal[]
  >([]);
  const [deliveryWithdrawalsLoading, setDeliveryWithdrawalsLoading] =
    useState(false);
  const [_deliverySettings, setDeliverySettings] =
    useState<DeliverySettings | null>(null);
  const [deliverySettingsLoading, setDeliverySettingsLoading] = useState(false);
  const [deliverySettingsSaving, setDeliverySettingsSaving] = useState(false);
  const [deliverySettingsForm, setDeliverySettingsForm] = useState({
    localPincodes: "721514,721504",
    localDeliveryCharge: "15",
    standardDeliveryCharge: "30",
    longDistanceCharge: "50",
    longDistanceMinKm: "10",
    longDistanceMaxKm: "20",
    deliveryRadius: "5",
    orderTimeoutMinutes: "2",
    defaultCommission: "10",
    commissionIsPercentage: true,
    phoneVisibilityHideAfterDelivery: true,
    notificationsEnabled: true,
  });
  const [partnerActionId, setPartnerActionId] = useState<bigint | null>(null);
  const [deliverySubTab, setDeliverySubTab] = useState("partners");

  // Reels state
  const [pendingReels, setPendingReels] = useState<Reel[]>([]);
  const [pendingReelsLoading, setPendingReelsLoading] = useState(false);
  const [approvedReels, setApprovedReels] = useState<Reel[]>([]);
  const [approvedReelsLoading, setApprovedReelsLoading] = useState(false);
  const [reelActionId, setReelActionId] = useState<bigint | null>(null);

  useEffect(() => {
    if (!actor) return;
    const loadSettings = async () => {
      setSettingsLoading(true);
      try {
        const s = await (actor as unknown as ExtendedActor).getAdminSettings();
        setSettings(s);
        setSettingsForm({
          referralRewardAmount: String(Number(s.referralRewardAmount)),
          minPurchaseAmount: String(Number(s.minPurchaseAmount)),
          maxReferralLimit: String(Number(s.maxReferralLimit)),
          minWithdrawalAmount: String(Number(s.minWithdrawalAmount)),
          referralEnabled: s.referralEnabled,
        });
      } catch (_err) {
        toast.error("Failed to load settings.");
      } finally {
        setSettingsLoading(false);
      }
    };
    void loadSettings();
  }, [actor]);

  const loadWithdrawals = async () => {
    if (!actor) return;
    setWithdrawalsLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).getPendingWithdrawals();
      setPendingWithdrawals(list);
    } catch (_err) {
      toast.error("Failed to load pending withdrawals.");
    } finally {
      setWithdrawalsLoading(false);
    }
  };

  const loadSupportChatUsers = async () => {
    if (!actor) return;
    setChatUsersLoading(true);
    try {
      const users = await (
        actor as unknown as ExtendedActor
      ).adminGetSupportChatUsers();
      setChatUsers(users);
      const nameEntries = await Promise.all(
        users.map(async (u) => {
          try {
            const profile = await (
              actor as unknown as ExtendedActor
            ).getUserProfile(u);
            return [
              u.toString(),
              profile?.name ?? `${u.toString().slice(0, 14)}...`,
            ] as [string, string];
          } catch {
            return [u.toString(), `${u.toString().slice(0, 14)}...`] as [
              string,
              string,
            ];
          }
        }),
      );
      setChatUserNames(Object.fromEntries(nameEntries));
    } catch (_err) {
      toast.error("Failed to load support chat users.");
    } finally {
      setChatUsersLoading(false);
    }
  };

  const openSupportChat = async (userId: Principal) => {
    if (!actor) return;
    setSelectedChatUser(userId);
    setSupportMessagesLoading(true);
    try {
      const msgs = await (
        actor as unknown as ExtendedActor
      ).adminGetSupportChat(userId);
      setSupportMessages(msgs.filter((m) => !m.isDeleted));
      setTimeout(
        () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
    } catch (_err) {
      toast.error("Failed to load conversation.");
    } finally {
      setSupportMessagesLoading(false);
    }
  };

  const handleAdminReply = async () => {
    if (!actor || !selectedChatUser || !replyText.trim()) return;
    setReplying(true);
    try {
      await (actor as unknown as ExtendedActor).sendChatMessage(
        selectedChatUser,
        replyText.trim(),
        "",
        "",
      );
      setReplyText("");
      const msgs = await (
        actor as unknown as ExtendedActor
      ).adminGetSupportChat(selectedChatUser);
      setSupportMessages(msgs.filter((m) => !m.isDeleted));
      setTimeout(
        () => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }),
        100,
      );
    } catch (_err) {
      toast.error("Failed to send reply.");
    } finally {
      setReplying(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!actor) return;
    setSettingsSaving(true);
    try {
      const updated: AdminSettings = {
        referralRewardAmount: BigInt(
          Math.floor(Number(settingsForm.referralRewardAmount)),
        ),
        minPurchaseAmount: BigInt(
          Math.floor(Number(settingsForm.minPurchaseAmount)),
        ),
        maxReferralLimit: BigInt(
          Math.floor(Number(settingsForm.maxReferralLimit)),
        ),
        minWithdrawalAmount: BigInt(
          Math.floor(Number(settingsForm.minWithdrawalAmount)),
        ),
        referralEnabled: settingsForm.referralEnabled,
      };
      await (actor as unknown as ExtendedActor).updateAdminSettings(updated);
      setSettings(updated);
      toast.success("Settings saved successfully!");
    } catch (_err) {
      toast.error("Failed to save settings.");
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleApprove = async (id: bigint) => {
    if (!actor) return;
    setProcessingId(id);
    try {
      await (actor as unknown as ExtendedActor).adminApproveWithdrawal(id);
      toast.success("Withdrawal approved!");
      await loadWithdrawals();
    } catch (_err) {
      toast.error("Failed to approve withdrawal.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: bigint) => {
    if (!actor) return;
    setProcessingId(id);
    try {
      await (actor as unknown as ExtendedActor).adminRejectWithdrawal(id);
      toast.success("Withdrawal rejected.");
      await loadWithdrawals();
    } catch (_err) {
      toast.error("Failed to reject withdrawal.");
    } finally {
      setProcessingId(null);
    }
  };

  // Delivery functions
  const loadDeliveryPartners = useCallback(async () => {
    if (!actor) return;
    setDeliveryPartnersLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).adminGetDeliveryPartners();
      setDeliveryPartners(list);
    } catch {
      toast.error("Failed to load delivery partners");
    } finally {
      setDeliveryPartnersLoading(false);
    }
  }, [actor]);

  const loadDeliveryOrders = useCallback(async () => {
    if (!actor) return;
    setDeliveryOrdersLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).adminGetDeliveryOrders();
      setDeliveryOrders(list);
    } catch {
      /* ignore */
    } finally {
      setDeliveryOrdersLoading(false);
    }
  }, [actor]);

  const loadDeliveryWithdrawals = useCallback(async () => {
    if (!actor) return;
    setDeliveryWithdrawalsLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).adminGetDeliveryWithdrawals();
      setDeliveryWithdrawals(list);
    } catch {
      /* ignore */
    } finally {
      setDeliveryWithdrawalsLoading(false);
    }
  }, [actor]);

  const loadDeliverySettings = useCallback(async () => {
    if (!actor) return;
    setDeliverySettingsLoading(true);
    try {
      const s = await (actor as unknown as ExtendedActor).getDeliverySettings();
      setDeliverySettings(s);
      setDeliverySettingsForm({
        localPincodes: s.localPincodes.join(","),
        localDeliveryCharge: String(Number(s.localDeliveryCharge)),
        standardDeliveryCharge: String(Number(s.standardDeliveryCharge)),
        longDistanceCharge: String(Number(s.longDistanceCharge)),
        longDistanceMinKm: String(Number(s.longDistanceMinKm)),
        longDistanceMaxKm: String(Number(s.longDistanceMaxKm)),
        deliveryRadius: String(Number(s.deliveryRadius)),
        orderTimeoutMinutes: String(Number(s.orderTimeoutMinutes)),
        defaultCommission: String(Number(s.defaultCommission)),
        commissionIsPercentage: s.commissionIsPercentage,
        phoneVisibilityHideAfterDelivery: s.phoneVisibilityHideAfterDelivery,
        notificationsEnabled: s.notificationsEnabled,
      });
    } catch {
      /* ignore */
    } finally {
      setDeliverySettingsLoading(false);
    }
  }, [actor]);

  const handleSaveDeliverySettings = async () => {
    if (!actor) return;
    setDeliverySettingsSaving(true);
    try {
      const updated: DeliverySettings = {
        localPincodes: deliverySettingsForm.localPincodes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        localDeliveryCharge: BigInt(
          Number(deliverySettingsForm.localDeliveryCharge),
        ),
        standardDeliveryCharge: BigInt(
          Number(deliverySettingsForm.standardDeliveryCharge),
        ),
        longDistanceCharge: BigInt(
          Number(deliverySettingsForm.longDistanceCharge),
        ),
        longDistanceMinKm: BigInt(
          Number(deliverySettingsForm.longDistanceMinKm),
        ),
        longDistanceMaxKm: BigInt(
          Number(deliverySettingsForm.longDistanceMaxKm),
        ),
        deliveryRadius: BigInt(Number(deliverySettingsForm.deliveryRadius)),
        orderTimeoutMinutes: BigInt(
          Number(deliverySettingsForm.orderTimeoutMinutes),
        ),
        defaultCommission: BigInt(
          Number(deliverySettingsForm.defaultCommission),
        ),
        commissionIsPercentage: deliverySettingsForm.commissionIsPercentage,
        phoneVisibilityHideAfterDelivery:
          deliverySettingsForm.phoneVisibilityHideAfterDelivery,
        notificationsEnabled: deliverySettingsForm.notificationsEnabled,
      };
      await (actor as unknown as ExtendedActor).adminUpdateDeliverySettings(
        updated,
      );
      setDeliverySettings(updated);
      toast.success("Delivery settings saved!");
    } catch {
      toast.error("Failed to save delivery settings");
    } finally {
      setDeliverySettingsSaving(false);
    }
  };

  const handlePartnerAction = async (
    partnerId: bigint,
    action: "approve" | "reject" | "suspend",
  ) => {
    if (!actor) return;
    setPartnerActionId(partnerId);
    try {
      if (action === "approve")
        await (actor as unknown as ExtendedActor).adminApproveDeliveryPartner(
          partnerId,
        );
      else if (action === "reject")
        await (actor as unknown as ExtendedActor).adminRejectDeliveryPartner(
          partnerId,
        );
      else
        await (actor as unknown as ExtendedActor).adminSuspendDeliveryPartner(
          partnerId,
        );
      toast.success(`Partner ${action}d!`);
      await loadDeliveryPartners();
    } catch {
      toast.error(`Failed to ${action} partner`);
    } finally {
      setPartnerActionId(null);
    }
  };

  const handleDeliveryWithdrawalAction = async (
    wid: bigint,
    action: "approve" | "reject",
  ) => {
    if (!actor) return;
    setProcessingId(wid);
    try {
      if (action === "approve")
        await (
          actor as unknown as ExtendedActor
        ).adminApproveDeliveryWithdrawal(wid);
      else
        await (actor as unknown as ExtendedActor).adminRejectDeliveryWithdrawal(
          wid,
        );
      toast.success(`Withdrawal ${action}d!`);
      await loadDeliveryWithdrawals();
    } catch {
      toast.error(`Failed to ${action} withdrawal`);
    } finally {
      setProcessingId(null);
    }
  };

  // Reels functions
  const loadPendingReels = useCallback(async () => {
    if (!actor) return;
    setPendingReelsLoading(true);
    try {
      const list = await (
        actor as unknown as ExtendedActor
      ).adminGetPendingReels();
      setPendingReels(list);
    } catch {
      /* ignore */
    } finally {
      setPendingReelsLoading(false);
    }
  }, [actor]);

  const loadApprovedReels = useCallback(async () => {
    if (!actor) return;
    setApprovedReelsLoading(true);
    try {
      const list = await (actor as unknown as ExtendedActor).getApprovedReels();
      setApprovedReels(list);
    } catch {
      /* ignore */
    } finally {
      setApprovedReelsLoading(false);
    }
  }, [actor]);

  const handleReelAction = async (
    reelId: bigint,
    action: "approve" | "reject" | "delete",
  ) => {
    if (!actor) return;
    setReelActionId(reelId);
    try {
      if (action === "approve")
        await (actor as unknown as ExtendedActor).adminApproveReel(reelId);
      else if (action === "reject")
        await (actor as unknown as ExtendedActor).adminRejectReel(reelId);
      else await (actor as unknown as ExtendedActor).adminDeleteReel(reelId);
      toast.success(`Reel ${action}d!`);
      await Promise.all([loadPendingReels(), loadApprovedReels()]);
    } catch {
      toast.error(`Failed to ${action} reel`);
    } finally {
      setReelActionId(null);
    }
  };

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
        <div className="overflow-x-auto hide-scrollbar mx-4 mt-3 mb-0">
          <TabsList className="flex gap-0.5 bg-muted rounded-xl p-1 w-max min-w-full">
            {[
              {
                value: "overview",
                label: "Overview",
                ocid: "admin.overview.tab",
                onSelect: undefined,
              },
              {
                value: "users",
                label: "Users",
                ocid: "admin.users.tab",
                onSelect: undefined,
              },
              {
                value: "sellers",
                label: "Sellers",
                ocid: "admin.sellers.tab",
                onSelect: undefined,
              },
              {
                value: "orders",
                label: "Orders",
                ocid: "admin.orders.tab",
                onSelect: undefined,
              },
              {
                value: "payments",
                label: "Pay",
                ocid: "admin.payments.tab",
                onSelect: undefined,
              },
              {
                value: "wallet",
                label: "Wallet",
                ocid: "admin.wallet.tab",
                onSelect: loadWithdrawals,
              },
              {
                value: "chats",
                label: "Chats",
                ocid: "admin.chats.tab",
                onSelect: loadSupportChatUsers,
              },
              {
                value: "delivery",
                label: "Delivery",
                ocid: "admin.delivery.tab",
                onSelect: loadDeliveryPartners,
              },
              {
                value: "reels",
                label: "Reels",
                ocid: "admin.reels.tab",
                onSelect: () => {
                  void loadPendingReels();
                  void loadApprovedReels();
                },
              },
              {
                value: "settings",
                label: "Settings",
                ocid: "admin.settings.tab",
                onSelect: undefined,
              },
            ].map(({ value, label, ocid, onSelect }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="text-[11px] py-1.5 px-3 rounded-lg flex-shrink-0 data-[state=active]:bg-primary data-[state=active]:text-white"
                onClick={onSelect ?? undefined}
                data-ocid={ocid}
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        {/* Overview */}
        <TabsContent value="overview" className="px-4 pt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                icon: Users,
                color: "text-blue-600",
                label: "Total Users",
                value: "12,847",
                change: "+8.3% this week",
              },
              {
                icon: ShoppingBag,
                color: "text-primary",
                label: "Active Sellers",
                value: "284",
                change: "+12 this week",
              },
              {
                icon: Package,
                color: "text-amber-600",
                label: "Today Orders",
                value: "1,423",
                change: "+156 vs yesterday",
              },
              {
                icon: TrendingUp,
                color: "text-green-600",
                label: "Revenue",
                value: "\u20b93.2L",
                change: "+24% this month",
              },
            ].map(({ icon: Icon, color, label, value, change }, i) => (
              <div
                key={label}
                className="bg-card rounded-2xl shadow-card p-4"
                data-ocid={`admin.stats.card.${i + 1}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${color}`} />
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
                <p className="font-black font-display text-2xl text-foreground">
                  {value}
                </p>
                <p className="text-xs text-green-600 font-semibold mt-1">
                  {change}
                </p>
              </div>
            ))}
          </div>
          <div className="bg-card rounded-2xl shadow-card p-4">
            <p className="font-display font-bold text-sm mb-3">Quick Actions</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-blue-50 rounded-xl"
                data-ocid="admin.primary_button"
              >
                <Users className="w-5 h-5 text-blue-600" />
                <span className="text-[10px] font-semibold text-blue-700">
                  Add User
                </span>
              </button>
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-orange-50 rounded-xl"
                data-ocid="admin.secondary_button"
              >
                <ShoppingBag className="w-5 h-5 text-primary" />
                <span className="text-[10px] font-semibold text-primary">
                  Add Product
                </span>
              </button>
              <button
                type="button"
                className="flex flex-col items-center gap-1.5 p-3 bg-green-50 rounded-xl"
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
                  {order.customer} &#183; {order.item}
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
              &#8377;15,840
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

        {/* Wallet */}
        <TabsContent value="wallet" className="px-4 pt-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              <h2 className="font-display font-bold text-base">
                Pending Withdrawals
              </h2>
            </div>
            <button
              type="button"
              onClick={loadWithdrawals}
              className="text-xs text-primary font-semibold"
              data-ocid="admin.wallet.refresh_button"
            >
              Refresh
            </button>
          </div>
          {withdrawalsLoading ? (
            <div className="space-y-3" data-ocid="admin.wallet.loading_state">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-20 rounded-2xl" />
              ))}
            </div>
          ) : pendingWithdrawals.length === 0 ? (
            <div
              className="bg-muted rounded-2xl p-6 flex flex-col items-center gap-2"
              data-ocid="admin.wallet.empty_state"
            >
              <Wallet className="w-8 h-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground font-medium">
                No pending withdrawals
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingWithdrawals.map((req, i) => {
                const isProcessing = processingId === req.id;
                return (
                  <div
                    key={Number(req.id)}
                    className="bg-card rounded-2xl shadow-card p-4"
                    data-ocid={`admin.wallet.row.${i + 1}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-foreground">
                          &#8377;{Number(req.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {req.upiId}
                        </p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">
                          User: {req.userId.toString().slice(0, 12)}...
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] ml-2 flex-shrink-0"
                      >
                        Pending
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                        onClick={() => handleApprove(req.id)}
                        disabled={isProcessing}
                        data-ocid={`admin.wallet.confirm_button.${i + 1}`}
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Approve
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 h-8 text-xs"
                        onClick={() => handleReject(req.id)}
                        disabled={isProcessing}
                        data-ocid={`admin.wallet.delete_button.${i + 1}`}
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="w-3 h-3 mr-1" />
                            Reject
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        {/* Support Chats */}
        <TabsContent
          value="chats"
          className="pt-4"
          data-ocid="admin.chats.panel"
        >
          {selectedChatUser ? (
            <div className="flex flex-col h-[calc(100vh-200px)]">
              <div className="flex items-center gap-3 px-4 pb-3 border-b border-border">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedChatUser(null);
                    setSupportMessages([]);
                  }}
                  className="p-1.5 rounded-full hover:bg-muted transition-colors"
                  data-ocid="admin.chats.back.button"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                    {getInitials(
                      chatUserNames[selectedChatUser.toString()] ?? "U",
                    )}
                  </AvatarFallback>
                </Avatar>
                <p className="font-semibold text-sm text-foreground">
                  {chatUserNames[selectedChatUser.toString()] ??
                    `${selectedChatUser.toString().slice(0, 16)}...`}
                </p>
              </div>
              <div className="flex-1 overflow-y-auto hide-scrollbar px-4 py-3 space-y-2">
                {supportMessagesLoading ? (
                  <div
                    className="space-y-2"
                    data-ocid="admin.chats.loading_state"
                  >
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`flex ${i % 2 === 0 ? "justify-end" : "justify-start"}`}
                      >
                        <Skeleton
                          className={`h-10 rounded-2xl bg-gray-200 ${i % 2 === 0 ? "w-40" : "w-56"}`}
                        />
                      </div>
                    ))}
                  </div>
                ) : supportMessages.length === 0 ? (
                  <div
                    className="flex flex-col items-center justify-center h-32"
                    data-ocid="admin.chats.empty_state"
                  >
                    <MessageCircle className="w-8 h-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      No messages yet
                    </p>
                  </div>
                ) : (
                  supportMessages.map((msg, index) => {
                    const isFromUser =
                      msg.senderId.toString() !== msg.recipientId.toString();
                    return (
                      <div
                        key={msg.id.toString()}
                        className={`flex flex-col ${isFromUser ? "items-start" : "items-end"}`}
                        data-ocid={`admin.chats.message.item.${index + 1}`}
                      >
                        <div
                          className={`max-w-[75%] px-3.5 py-2.5 rounded-2xl ${isFromUser ? "bg-muted text-foreground rounded-bl-md" : "bg-primary text-primary-foreground rounded-br-md"}`}
                        >
                          {msg.imageUrl && (
                            <img
                              src={msg.imageUrl}
                              alt="attachment"
                              className="rounded-xl max-w-full mb-1 max-h-40 object-cover"
                            />
                          )}
                          {msg.text && (
                            <p className="text-sm leading-relaxed">
                              {msg.text}
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-0.5 px-1">
                          {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="border-t border-border px-4 py-3 flex items-end gap-2">
                <Textarea
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void handleAdminReply();
                    }
                  }}
                  placeholder="Type a reply..."
                  rows={1}
                  disabled={replying}
                  className="flex-1 resize-none min-h-[40px] max-h-24 text-sm rounded-2xl"
                  data-ocid="admin.chats.reply.textarea"
                />
                <Button
                  size="sm"
                  onClick={handleAdminReply}
                  disabled={replying || !replyText.trim()}
                  className="rounded-xl h-10 w-10 p-0 flex-shrink-0"
                  data-ocid="admin.chats.reply.submit_button"
                >
                  {replying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>
          ) : (
            <div className="px-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  <h2 className="font-display font-bold text-base">
                    Support Chats
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={loadSupportChatUsers}
                  className="text-xs text-primary font-semibold"
                  data-ocid="admin.chats.refresh_button"
                >
                  Refresh
                </button>
              </div>
              {chatUsersLoading ? (
                <div
                  className="space-y-3"
                  data-ocid="admin.chats.users.loading_state"
                >
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-full" />
                      <div className="flex-1 space-y-1.5">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-48" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : chatUsers.length === 0 ? (
                <div
                  className="bg-muted rounded-2xl p-6 flex flex-col items-center gap-2"
                  data-ocid="admin.chats.empty_state"
                >
                  <MessageCircle className="w-8 h-8 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground font-medium">
                    No support chats yet
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {chatUsers.map((userId, i) => (
                    <button
                      key={userId.toString()}
                      type="button"
                      onClick={() => void openSupportChat(userId)}
                      className="w-full flex items-center gap-3 bg-card rounded-xl p-3.5 shadow-card hover:bg-muted transition-colors text-left"
                      data-ocid={`admin.chats.user.item.${i + 1}`}
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                          {getInitials(chatUserNames[userId.toString()] ?? "U")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">
                          {chatUserNames[userId.toString()] ??
                            `${userId.toString().slice(0, 16)}...`}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Tap to open conversation
                        </p>
                      </div>
                      <MessageCircle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* Delivery Tab */}
        <TabsContent
          value="delivery"
          className="px-4 pt-4"
          data-ocid="admin.delivery.panel"
        >
          {/* Delivery sub-tabs */}
          <div className="flex gap-1 mb-4 overflow-x-auto hide-scrollbar">
            {["partners", "orders", "withdrawals", "settings"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setDeliverySubTab(t);
                  if (t === "partners") void loadDeliveryPartners();
                  else if (t === "orders") void loadDeliveryOrders();
                  else if (t === "withdrawals") void loadDeliveryWithdrawals();
                  else void loadDeliverySettings();
                }}
                className={`capitalize text-xs px-3 py-1.5 rounded-full font-semibold flex-shrink-0 transition-colors ${
                  deliverySubTab === t
                    ? "bg-amber-500 text-white"
                    : "bg-muted text-muted-foreground"
                }`}
                data-ocid={`admin.delivery.${t}.tab`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Partners */}
          {deliverySubTab === "partners" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-amber-500" />
                  <h3 className="font-display font-bold text-sm">
                    Delivery Partners
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void loadDeliveryPartners()}
                  className="text-xs text-primary font-semibold"
                  data-ocid="admin.delivery.partners.refresh.button"
                >
                  Refresh
                </button>
              </div>
              {deliveryPartnersLoading ? (
                <div
                  className="space-y-3"
                  data-ocid="admin.delivery.partners.loading_state"
                >
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-24 rounded-2xl" />
                  ))}
                </div>
              ) : deliveryPartners.length === 0 ? (
                <div
                  className="bg-muted rounded-2xl p-5 text-center"
                  data-ocid="admin.delivery.partners.empty_state"
                >
                  <Truck className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No delivery partners yet
                  </p>
                </div>
              ) : (
                deliveryPartners.map((p, i) => (
                  <div
                    key={p.id.toString()}
                    className="bg-card rounded-2xl shadow-card p-4"
                    data-ocid={`admin.delivery.partner.item.${i + 1}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-bold text-sm text-foreground">
                          {p.fullName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {p.phone} · {p.vehicleType}
                        </p>
                      </div>
                      {getPartnerStatusBadge(p.status)}
                    </div>
                    <div className="flex gap-2">
                      {("pending" in p.status || "rejected" in p.status) && (
                        <Button
                          size="sm"
                          className="flex-1 h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                          onClick={() => handlePartnerAction(p.id, "approve")}
                          disabled={partnerActionId === p.id}
                          data-ocid={`admin.delivery.partner.confirm_button.${i + 1}`}
                        >
                          {partnerActionId === p.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            "Approve"
                          )}
                        </Button>
                      )}
                      {"pending" in p.status && (
                        <Button
                          size="sm"
                          variant="destructive"
                          className="flex-1 h-7 text-xs"
                          onClick={() => handlePartnerAction(p.id, "reject")}
                          disabled={partnerActionId === p.id}
                          data-ocid={`admin.delivery.partner.delete_button.${i + 1}`}
                        >
                          Reject
                        </Button>
                      )}
                      {"approved" in p.status && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 h-7 text-xs"
                          onClick={() => handlePartnerAction(p.id, "suspend")}
                          disabled={partnerActionId === p.id}
                          data-ocid={`admin.delivery.partner.cancel_button.${i + 1}`}
                        >
                          Suspend
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Orders */}
          {deliverySubTab === "orders" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-amber-500" />
                  <h3 className="font-display font-bold text-sm">
                    Delivery Orders
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void loadDeliveryOrders()}
                  className="text-xs text-primary font-semibold"
                >
                  Refresh
                </button>
              </div>
              {deliveryOrdersLoading ? (
                <div
                  className="space-y-3"
                  data-ocid="admin.delivery.orders.loading_state"
                >
                  {[1, 2, 3].map((n) => (
                    <Skeleton key={n} className="h-20 rounded-2xl" />
                  ))}
                </div>
              ) : deliveryOrders.length === 0 ? (
                <div
                  className="bg-muted rounded-2xl p-5 text-center"
                  data-ocid="admin.delivery.orders.empty_state"
                >
                  <Package className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No delivery orders yet
                  </p>
                </div>
              ) : (
                deliveryOrders.map((o, i) => (
                  <div
                    key={o.id.toString()}
                    className="bg-card rounded-xl shadow-card p-3.5"
                    data-ocid={`admin.delivery.order.item.${i + 1}`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-bold text-foreground">
                        #{o.orderId}
                      </p>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                        {"waitingAssignment" in o.status
                          ? "Waiting"
                          : "waitingAssignment" in o.status
                            ? "Waiting"
                            : "active"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {o.pickupAddress}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      → {o.deliveryAddress}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Withdrawals */}
          {deliverySubTab === "withdrawals" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-amber-500" />
                  <h3 className="font-display font-bold text-sm">
                    Delivery Withdrawals
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void loadDeliveryWithdrawals()}
                  className="text-xs text-primary font-semibold"
                >
                  Refresh
                </button>
              </div>
              {deliveryWithdrawalsLoading ? (
                <div
                  className="space-y-3"
                  data-ocid="admin.delivery.withdrawals.loading_state"
                >
                  {[1, 2].map((n) => (
                    <Skeleton key={n} className="h-20 rounded-2xl" />
                  ))}
                </div>
              ) : deliveryWithdrawals.length === 0 ? (
                <div
                  className="bg-muted rounded-2xl p-5 text-center"
                  data-ocid="admin.delivery.withdrawals.empty_state"
                >
                  <Wallet className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No withdrawal requests
                  </p>
                </div>
              ) : (
                deliveryWithdrawals.map((w, i) => {
                  const isPending = "pending" in w.status;
                  return (
                    <div
                      key={w.id.toString()}
                      className="bg-card rounded-2xl shadow-card p-4"
                      data-ocid={`admin.delivery.withdrawal.item.${i + 1}`}
                    >
                      <div className="flex justify-between mb-3">
                        <div>
                          <p className="font-bold text-sm text-foreground">
                            ₹{Number(w.amount)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {w.upiId}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            isPending
                              ? "bg-amber-100 text-amber-700"
                              : "approved" in w.status
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {"pending" in w.status
                            ? "Pending"
                            : "approved" in w.status
                              ? "Approved"
                              : "Rejected"}
                        </span>
                      </div>
                      {isPending && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="flex-1 h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                            onClick={() =>
                              handleDeliveryWithdrawalAction(w.id, "approve")
                            }
                            disabled={processingId === w.id}
                            data-ocid={`admin.delivery.withdrawal.confirm_button.${i + 1}`}
                          >
                            {processingId === w.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              "Approve"
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1 h-7 text-xs"
                            onClick={() =>
                              handleDeliveryWithdrawalAction(w.id, "reject")
                            }
                            disabled={processingId === w.id}
                            data-ocid={`admin.delivery.withdrawal.delete_button.${i + 1}`}
                          >
                            Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Delivery Settings */}
          {deliverySubTab === "settings" && (
            <div className="bg-card rounded-2xl shadow-card p-4 space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <Settings className="w-4 h-4 text-primary" />
                <h3 className="font-display font-bold text-sm">
                  Delivery Settings
                </h3>
              </div>
              {deliverySettingsLoading ? (
                <div
                  className="space-y-3"
                  data-ocid="admin.delivery.settings.loading_state"
                >
                  {[1, 2, 3, 4].map((n) => (
                    <Skeleton key={n} className="h-12 rounded-xl" />
                  ))}
                </div>
              ) : (
                <>
                  {[
                    {
                      key: "localPincodes",
                      label: "Local Pincodes (comma-separated)",
                      placeholder: "721514,721504",
                    },
                    {
                      key: "localDeliveryCharge",
                      label: "Local Delivery Charge (₹)",
                      placeholder: "15",
                    },
                    {
                      key: "standardDeliveryCharge",
                      label: "Standard Delivery Charge (₹)",
                      placeholder: "30",
                    },
                    {
                      key: "longDistanceCharge",
                      label: "Long Distance Charge (₹)",
                      placeholder: "50",
                    },
                    {
                      key: "longDistanceMinKm",
                      label: "Long Distance Min (KM)",
                      placeholder: "10",
                    },
                    {
                      key: "longDistanceMaxKm",
                      label: "Long Distance Max (KM)",
                      placeholder: "20",
                    },
                    {
                      key: "deliveryRadius",
                      label: "Delivery Radius (KM)",
                      placeholder: "5",
                    },
                    {
                      key: "orderTimeoutMinutes",
                      label: "Order Timeout (minutes)",
                      placeholder: "2",
                    },
                    {
                      key: "defaultCommission",
                      label: "Default Commission",
                      placeholder: "10",
                    },
                  ].map(({ key, label, placeholder }) => (
                    <div key={key}>
                      <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">
                        {label}
                      </Label>
                      <Input
                        value={
                          deliverySettingsForm[
                            key as keyof typeof deliverySettingsForm
                          ] as string
                        }
                        onChange={(e) =>
                          setDeliverySettingsForm((p) => ({
                            ...p,
                            [key]: e.target.value,
                          }))
                        }
                        placeholder={placeholder}
                        data-ocid={`admin.delivery.settings.${key}.input`}
                      />
                    </div>
                  ))}
                  {[
                    {
                      key: "commissionIsPercentage",
                      label: "Commission is Percentage",
                    },
                    {
                      key: "phoneVisibilityHideAfterDelivery",
                      label: "Hide Partner Phone After Delivery",
                    },
                    {
                      key: "notificationsEnabled",
                      label: "Notifications Enabled",
                    },
                  ].map(({ key, label }) => (
                    <div
                      key={key}
                      className="flex items-center justify-between py-1"
                    >
                      <p className="text-sm font-semibold text-foreground">
                        {label}
                      </p>
                      <Switch
                        checked={
                          deliverySettingsForm[
                            key as keyof typeof deliverySettingsForm
                          ] as boolean
                        }
                        onCheckedChange={(val) =>
                          setDeliverySettingsForm((p) => ({ ...p, [key]: val }))
                        }
                        data-ocid={`admin.delivery.settings.${key}.switch`}
                      />
                    </div>
                  ))}
                  <Button
                    className="w-full"
                    onClick={() => void handleSaveDeliverySettings()}
                    disabled={deliverySettingsSaving}
                    data-ocid="admin.delivery.settings.submit_button"
                  >
                    {deliverySettingsSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Delivery Settings"
                    )}
                  </Button>
                </>
              )}
            </div>
          )}
        </TabsContent>

        {/* Reels Tab */}
        <TabsContent
          value="reels"
          className="px-4 pt-4"
          data-ocid="admin.reels.panel"
        >
          {/* Pending Reels */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-amber-500" />
                <h3 className="font-display font-bold text-sm">
                  Pending Approval
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void loadPendingReels()}
                className="text-xs text-primary font-semibold"
                data-ocid="admin.reels.pending.refresh.button"
              >
                Refresh
              </button>
            </div>
            {pendingReelsLoading ? (
              <div
                className="space-y-3"
                data-ocid="admin.reels.pending.loading_state"
              >
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-24 rounded-2xl" />
                ))}
              </div>
            ) : pendingReels.length === 0 ? (
              <div
                className="bg-muted rounded-2xl p-5 text-center"
                data-ocid="admin.reels.pending.empty_state"
              >
                <Film className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">
                  No pending reels
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingReels.map((reel, i) => (
                  <div
                    key={reel.id.toString()}
                    className="bg-card rounded-2xl shadow-card p-4"
                    data-ocid={`admin.reels.pending.item.${i + 1}`}
                  >
                    <p className="font-bold text-sm text-foreground mb-1">
                      {reel.title}
                    </p>
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                      {reel.description}
                    </p>
                    {reel.productTag && (
                      <p className="text-xs text-amber-600 mb-2">
                        Product:{" "}
                        {Array.isArray(reel.productTag)
                          ? (reel.productTag[0]?.productName ?? "-")
                          : ((reel.productTag as any)?.productName ?? "-")}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="flex-1 h-7 text-xs bg-green-600 hover:bg-green-700 text-white"
                        onClick={() =>
                          void handleReelAction(reel.id, "approve")
                        }
                        disabled={reelActionId === reel.id}
                        data-ocid={`admin.reels.confirm_button.${i + 1}`}
                      >
                        {reelActionId === reel.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          "Approve"
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="flex-1 h-7 text-xs"
                        onClick={() => void handleReelAction(reel.id, "reject")}
                        disabled={reelActionId === reel.id}
                        data-ocid={`admin.reels.delete_button.${i + 1}`}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Approved Reels */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <h3 className="font-display font-bold text-sm">
                  Published Reels
                </h3>
              </div>
              <button
                type="button"
                onClick={() => void loadApprovedReels()}
                className="text-xs text-primary font-semibold"
                data-ocid="admin.reels.approved.refresh.button"
              >
                Refresh
              </button>
            </div>
            {approvedReelsLoading ? (
              <div
                className="space-y-3"
                data-ocid="admin.reels.approved.loading_state"
              >
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-16 rounded-2xl" />
                ))}
              </div>
            ) : approvedReels.length === 0 ? (
              <div
                className="bg-muted rounded-2xl p-5 text-center"
                data-ocid="admin.reels.approved.empty_state"
              >
                <p className="text-sm text-muted-foreground">
                  No published reels yet
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {approvedReels.map((reel, i) => (
                  <div
                    key={reel.id.toString()}
                    className="bg-card rounded-xl shadow-card p-3.5 flex items-center gap-3"
                    data-ocid={`admin.reels.approved.item.${i + 1}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {reel.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {Number(reel.likesCount)} likes ·{" "}
                        {Number(reel.commentsCount)} comments
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-7 text-xs"
                      onClick={() => void handleReelAction(reel.id, "delete")}
                      disabled={reelActionId === reel.id}
                      data-ocid={`admin.reels.approved.delete_button.${i + 1}`}
                    >
                      {reelActionId === reel.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        "Delete"
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings" className="px-4 pt-4">
          <div className="bg-card rounded-2xl shadow-card p-4">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-5 h-5 text-primary" />
              <h2 className="font-display font-bold text-base">
                Referral &amp; Wallet Settings
              </h2>
            </div>
            {settingsLoading ? (
              <div
                className="space-y-4"
                data-ocid="admin.settings.loading_state"
              >
                {[1, 2, 3, 4].map((n) => (
                  <Skeleton key={n} className="h-14 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label
                    htmlFor="setting-reward"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
                  >
                    Referral Reward Amount (&#8377;)
                  </Label>
                  <Input
                    id="setting-reward"
                    type="number"
                    inputMode="numeric"
                    value={settingsForm.referralRewardAmount}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        referralRewardAmount: e.target.value,
                      }))
                    }
                    placeholder="25"
                    data-ocid="admin.settings.reward.input"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="setting-minpurchase"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
                  >
                    Minimum Purchase for Reward (&#8377;)
                  </Label>
                  <Input
                    id="setting-minpurchase"
                    type="number"
                    inputMode="numeric"
                    value={settingsForm.minPurchaseAmount}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        minPurchaseAmount: e.target.value,
                      }))
                    }
                    placeholder="149"
                    data-ocid="admin.settings.minpurchase.input"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="setting-maxreferral"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
                  >
                    Max Referral Limit (Normal Users)
                  </Label>
                  <Input
                    id="setting-maxreferral"
                    type="number"
                    inputMode="numeric"
                    value={settingsForm.maxReferralLimit}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        maxReferralLimit: e.target.value,
                      }))
                    }
                    placeholder="5"
                    data-ocid="admin.settings.maxreferral.input"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="setting-minwithdraw"
                    className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
                  >
                    Minimum Withdrawal Amount (&#8377;)
                  </Label>
                  <Input
                    id="setting-minwithdraw"
                    type="number"
                    inputMode="numeric"
                    value={settingsForm.minWithdrawalAmount}
                    onChange={(e) =>
                      setSettingsForm((p) => ({
                        ...p,
                        minWithdrawalAmount: e.target.value,
                      }))
                    }
                    placeholder="100"
                    data-ocid="admin.settings.minwithdraw.input"
                  />
                </div>
                <div className="flex items-center justify-between py-1">
                  <div>
                    <p className="font-semibold text-sm text-foreground">
                      Referral System
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {settingsForm.referralEnabled ? "Active" : "Paused"}
                    </p>
                  </div>
                  <Switch
                    checked={settingsForm.referralEnabled}
                    onCheckedChange={(checked) =>
                      setSettingsForm((p) => ({
                        ...p,
                        referralEnabled: checked,
                      }))
                    }
                    data-ocid="admin.settings.referral.switch"
                  />
                </div>
                <Button
                  className="w-full mt-2"
                  onClick={handleSaveSettings}
                  disabled={settingsSaving}
                  data-ocid="admin.settings.submit_button"
                >
                  {settingsSaving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Settings"
                  )}
                </Button>
                {settings && (
                  <p className="text-center text-xs text-muted-foreground">
                    Last saved: Reward &#8377;
                    {Number(settings.referralRewardAmount)} &#183; Min purchase
                    &#8377;{Number(settings.minPurchaseAmount)}
                  </p>
                )}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
