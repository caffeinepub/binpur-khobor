import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import type { Page } from "@/types";
import type { Principal } from "@icp-sdk/core/principal";
import {
  Bell,
  ChevronRight,
  Clock,
  HelpCircle,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Settings,
  Star,
  User as UserIcon,
  Wallet,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface ProfilePageProps {
  setActivePage: (page: Page) => void;
  isAdmin?: boolean;
  userName?: string;
  onMessageUser?: (userId: Principal) => void;
}

interface WalletBalance {
  availableBalance: bigint;
  pendingBalance: bigint;
  totalBalance: bigint;
}

interface WithdrawalRequest {
  id: bigint;
  userId: unknown;
  amount: bigint;
  upiId: string;
  status: { pending: null } | { approved: null } | { rejected: null };
  createdAt: bigint;
}

function getStatusVariant(
  status: WithdrawalRequest["status"],
): "default" | "secondary" | "destructive" {
  if ("approved" in status) return "default";
  if ("rejected" in status) return "destructive";
  return "secondary";
}

function getStatusLabel(status: WithdrawalRequest["status"]): string {
  if ("approved" in status) return "Approved";
  if ("rejected" in status) return "Rejected";
  return "Pending";
}

function formatDate(nanoTimestamp: bigint): string {
  const ms = Number(nanoTimestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Extended actor type for new backend APIs
type ExtendedActor = {
  getWalletBalance(): Promise<WalletBalance>;
  getWithdrawalHistory(): Promise<Array<WithdrawalRequest>>;
  getAdminSettings(): Promise<{
    minWithdrawalAmount: bigint;
    referralRewardAmount: bigint;
    minPurchaseAmount: bigint;
    maxReferralLimit: bigint;
    referralEnabled: boolean;
  }>;
  requestWithdrawal(amount: bigint, upiId: string): Promise<bigint>;
};
export default function ProfilePage({
  setActivePage,
  isAdmin,
  userName,
  onMessageUser,
}: ProfilePageProps) {
  const { clear, identity } = useInternetIdentity();
  const { actor } = useActor();

  const displayName = userName || "User";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Wallet state
  const [wallet, setWallet] = useState<WalletBalance | null>(null);
  const [walletLoading, setWalletLoading] = useState(false);
  const [withdrawalHistory, setWithdrawalHistory] = useState<
    WithdrawalRequest[]
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [minWithdrawal, setMinWithdrawal] = useState(100);

  // Withdrawal modal state
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawUpi, setWithdrawUpi] = useState("");
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawErrors, setWithdrawErrors] = useState<{
    amount?: string;
    upi?: string;
  }>({});

  useEffect(() => {
    if (!actor) return;
    const load = async () => {
      setWalletLoading(true);
      setHistoryLoading(true);
      try {
        const xActor = actor as unknown as ExtendedActor;
        const [balance, history, settings] = await Promise.all([
          xActor.getWalletBalance(),
          xActor.getWithdrawalHistory(),
          xActor.getAdminSettings(),
        ]);
        setWallet(balance);
        setWithdrawalHistory(history);
        setMinWithdrawal(Number(settings.minWithdrawalAmount));
      } catch (_err) {
        toast.error("Failed to load wallet data.");
      } finally {
        setWalletLoading(false);
        setHistoryLoading(false);
      }
    };
    void load();
  }, [actor]);

  const handleLogout = () => {
    clear();
    toast.success("Logged out successfully");
  };

  const validateWithdrawal = () => {
    const errors: { amount?: string; upi?: string } = {};
    const amt = Number(withdrawAmount);
    const available = wallet ? Number(wallet.availableBalance) : 0;
    if (!withdrawAmount || Number.isNaN(amt) || amt <= 0) {
      errors.amount = "Enter a valid amount.";
    } else if (amt < minWithdrawal) {
      errors.amount = `Minimum withdrawal is \u20b9${minWithdrawal}.`;
    } else if (amt > available) {
      errors.amount = `Insufficient available balance (\u20b9${available}).`;
    }
    if (!withdrawUpi.trim()) {
      errors.upi = "UPI ID is required.";
    } else if (!withdrawUpi.includes("@")) {
      errors.upi = "Enter a valid UPI ID (e.g., name@upi).";
    }
    setWithdrawErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleWithdraw = async () => {
    if (!validateWithdrawal() || !actor) return;
    setWithdrawing(true);
    try {
      await (actor as unknown as ExtendedActor).requestWithdrawal(
        BigInt(Math.floor(Number(withdrawAmount))),
        withdrawUpi.trim(),
      );
      toast.success(
        "Withdrawal request submitted! Admin will process within 24 hours.",
      );
      setWithdrawOpen(false);
      setWithdrawAmount("");
      setWithdrawUpi("");
      setWithdrawErrors({});
      // Refresh wallet and history
      const xActor2 = actor as unknown as ExtendedActor;
      const [balance, history] = await Promise.all([
        xActor2.getWalletBalance(),
        xActor2.getWithdrawalHistory(),
      ]);
      setWallet(balance);
      setWithdrawalHistory(history);
    } catch (_err) {
      toast.error("Failed to submit withdrawal request.");
    } finally {
      setWithdrawing(false);
    }
  };

  const totalBalance = wallet ? Number(wallet.totalBalance) : 0;
  const availableBalance = wallet ? Number(wallet.availableBalance) : 0;
  const pendingBalance = wallet ? Number(wallet.pendingBalance) : 0;

  const myPrincipal = identity?.getPrincipal();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="pb-8"
    >
      {/* Profile Header */}
      <div className="gradient-orange px-4 pt-6 pb-10">
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-white/20 border-4 border-white/50 flex items-center justify-center">
            <span className="text-white font-black text-2xl font-display">
              {initials}
            </span>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2">
              <h1 className="font-display font-black text-xl text-white">
                {displayName}
              </h1>
              {isAdmin && (
                <Star className="w-5 h-5 fill-amber-300 text-amber-300" />
              )}
            </div>
            <div className="flex items-center justify-center gap-2 mt-1">
              {isAdmin ? (
                <span className="bg-amber-400/30 text-amber-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  Admin
                </span>
              ) : (
                <span className="bg-white/20 text-white/80 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  Member
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="font-black text-white text-lg font-display">0</p>
              <p className="text-white/80 text-xs">Posts</p>
            </div>
            <div className="text-center">
              <p className="font-black text-white text-lg font-display">0</p>
              <p className="text-white/80 text-xs">Followers</p>
            </div>
            <div className="text-center">
              <p className="font-black text-white text-lg font-display">1</p>
              <p className="text-white/80 text-xs">Following</p>
            </div>
          </div>

          {/* Message button for other users */}
          {onMessageUser && myPrincipal && (
            <button
              type="button"
              onClick={() => {
                if (myPrincipal)
                  onMessageUser(myPrincipal as unknown as Principal);
              }}
              className="flex items-center gap-2 bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl px-4 py-2 text-white text-sm font-semibold transition-colors"
              data-ocid="profile.message.button"
            >
              <MessageCircle className="w-4 h-4" />
              Message
            </button>
          )}
        </div>
      </div>

      <div className="px-4 -mt-5 space-y-4">
        {/* ======= WALLET SECTION ======= */}
        <div
          className="bg-card rounded-2xl shadow-card overflow-hidden"
          data-ocid="profile.wallet.card"
        >
          {/* Wallet Header */}
          <div
            className="px-4 py-3"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.7 0.195 50), oklch(0.64 0.21 40))",
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5 text-white" />
                <h2 className="font-display font-bold text-white text-base">
                  My Wallet
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setWithdrawOpen(true)}
                className="bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl px-3 py-1.5 text-white text-xs font-bold transition-colors active:scale-95"
                data-ocid="profile.wallet.open_modal_button"
              >
                Withdraw
              </button>
            </div>
          </div>

          {/* Balance Cards */}
          <div className="p-4">
            {walletLoading ? (
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((n) => (
                  <Skeleton key={n} className="h-16 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-amber-50 rounded-xl p-3">
                  <p className="text-[10px] text-amber-600 font-semibold uppercase tracking-wide mb-1">
                    Total
                  </p>
                  <p className="font-display font-black text-amber-700 text-lg">
                    &#8377;{totalBalance}
                  </p>
                </div>
                <div className="bg-green-50 rounded-xl p-3">
                  <p className="text-[10px] text-green-600 font-semibold uppercase tracking-wide mb-1">
                    Available
                  </p>
                  <p className="font-display font-black text-green-700 text-lg">
                    &#8377;{availableBalance}
                  </p>
                </div>
                <div className="bg-orange-50 rounded-xl p-3">
                  <p className="text-[10px] text-orange-600 font-semibold uppercase tracking-wide mb-1">
                    Pending
                  </p>
                  <p className="font-display font-black text-orange-700 text-lg">
                    &#8377;{pendingBalance}
                  </p>
                </div>
              </div>
            )}

            {/* Withdrawal History */}
            <div className="mt-4">
              <p className="font-display font-bold text-sm text-foreground mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                Withdrawal History
              </p>
              {historyLoading ? (
                <div className="space-y-2">
                  {[1, 2].map((n) => (
                    <Skeleton key={n} className="h-12 rounded-xl" />
                  ))}
                </div>
              ) : withdrawalHistory.length === 0 ? (
                <div
                  className="bg-muted rounded-xl p-3 flex flex-col items-center gap-1"
                  data-ocid="profile.wallet.empty_state"
                >
                  <Wallet className="w-6 h-6 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground">
                    No withdrawals yet
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {withdrawalHistory.map((req, i) => (
                    <div
                      key={Number(req.id)}
                      className="flex items-center gap-3 bg-muted rounded-xl px-3 py-2.5"
                      data-ocid={`profile.wallet.row.${i + 1}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-xs text-foreground truncate">
                          {req.upiId}
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          {formatDate(req.createdAt)}
                        </p>
                      </div>
                      <p className="font-bold text-sm text-foreground flex-shrink-0">
                        &#8377;{Number(req.amount)}
                      </p>
                      <Badge
                        variant={getStatusVariant(req.status)}
                        className="text-[10px] px-2 py-0.5 flex-shrink-0"
                        data-ocid={`profile.wallet.status.${i + 1}`}
                      >
                        {getStatusLabel(req.status)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Orders Quick Access */}
        <button
          type="button"
          className="w-full bg-card rounded-2xl shadow-card p-4 flex items-center justify-between active:scale-[0.98] transition-transform"
          onClick={() => setActivePage("orders")}
          data-ocid="profile.orders.button"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-orange rounded-xl flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-sm text-foreground">My Orders</p>
              <p className="text-xs text-muted-foreground">Track your orders</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Chat Access */}
        <button
          type="button"
          className="w-full bg-card rounded-2xl shadow-card p-4 flex items-center justify-between active:scale-[0.98] transition-transform"
          onClick={() => setActivePage("chat")}
          data-ocid="profile.chat.button"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-sm text-foreground">Messages</p>
              <p className="text-xs text-muted-foreground">Chat with others</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>

        {/* Settings Accordion */}
        <div
          className="bg-card rounded-2xl shadow-card overflow-hidden"
          data-ocid="profile.settings.panel"
        >
          <div className="px-4 pt-4 pb-2 flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-base">Settings</h2>
          </div>
          <Accordion type="single" collapsible className="px-2">
            <AccordionItem value="edit-profile" className="border-none">
              <AccordionTrigger
                className="py-3 px-2 text-sm font-semibold hover:no-underline"
                data-ocid="profile.edit_profile.button"
              >
                <div className="flex items-center gap-3">
                  <UserIcon className="w-4 h-4 text-primary" />
                  Edit Profile
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-3">
                <p className="text-sm text-muted-foreground">
                  Update your name, bio, and profile photo.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="notifications" className="border-none">
              <AccordionTrigger
                className="py-3 px-2 text-sm font-semibold hover:no-underline"
                data-ocid="profile.notifications.button"
              >
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-primary" />
                  Notifications
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-3">
                <p className="text-sm text-muted-foreground">
                  Manage your notification preferences.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="privacy" className="border-none">
              <AccordionTrigger
                className="py-3 px-2 text-sm font-semibold hover:no-underline"
                data-ocid="profile.privacy.button"
              >
                <div className="flex items-center gap-3">
                  <Lock className="w-4 h-4 text-primary" />
                  Privacy
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-3">
                <p className="text-sm text-muted-foreground">
                  Control your privacy and security settings.
                </p>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="help" className="border-none">
              <AccordionTrigger
                className="py-3 px-2 text-sm font-semibold hover:no-underline"
                data-ocid="profile.help.button"
              >
                <div className="flex items-center gap-3">
                  <HelpCircle className="w-4 h-4 text-primary" />
                  Help &amp; Support
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-2 pb-4">
                <div className="space-y-2">
                  <a
                    href="https://wa.me/918918719196"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-green-600 text-sm font-medium"
                    data-ocid="profile.whatsapp.link"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp: +91 8918719196
                  </a>
                  <a
                    href="mailto:binpurkhobor@gmail.com"
                    className="flex items-center gap-2 text-blue-600 text-sm font-medium"
                    data-ocid="profile.email.link"
                  >
                    <Mail className="w-4 h-4" />
                    binpurkhobor@gmail.com
                  </a>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Admin Panel (only for admin) */}
        {isAdmin && (
          <button
            type="button"
            className="w-full bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform"
            onClick={() => setActivePage("admin")}
            data-ocid="profile.admin.button"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 gradient-orange rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-white fill-white" />
              </div>
              <div className="text-left">
                <p className="font-bold text-sm text-amber-800">Admin Panel</p>
                <p className="text-xs text-amber-600">Manage platform</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-amber-500" />
          </button>
        )}

        {/* Logout */}
        <button
          type="button"
          className="w-full bg-red-50 text-red-600 font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 active:scale-95 transition-transform border border-red-100"
          onClick={handleLogout}
          data-ocid="profile.delete_button"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>

        <p className="text-center text-xs text-muted-foreground pb-2">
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
      </div>

      {/* Withdrawal Modal */}
      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent
          className="max-w-[360px] rounded-2xl"
          data-ocid="profile.wallet.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display font-bold flex items-center gap-2">
              <Wallet className="w-5 h-5 text-primary" />
              Withdraw Funds
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {/* Balance info */}
            <div className="bg-green-50 rounded-xl px-4 py-3">
              <p className="text-xs text-green-600 font-semibold">
                Available Balance
              </p>
              <p className="font-display font-black text-green-700 text-xl">
                &#8377;{availableBalance}
              </p>
            </div>

            {/* Amount */}
            <div>
              <Label
                htmlFor="withdraw-amount"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
              >
                Amount (min &#8377;{minWithdrawal})
              </Label>
              <Input
                id="withdraw-amount"
                type="number"
                inputMode="numeric"
                placeholder={`e.g. ${minWithdrawal}`}
                value={withdrawAmount}
                onChange={(e) => {
                  setWithdrawAmount(e.target.value);
                  if (withdrawErrors.amount)
                    setWithdrawErrors((p) => ({ ...p, amount: undefined }));
                }}
                data-ocid="profile.wallet.amount.input"
              />
              {withdrawErrors.amount && (
                <p
                  className="text-red-500 text-xs mt-1"
                  data-ocid="profile.wallet.amount.error_state"
                >
                  {withdrawErrors.amount}
                </p>
              )}
            </div>

            {/* UPI ID */}
            <div>
              <Label
                htmlFor="withdraw-upi"
                className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block"
              >
                UPI ID
              </Label>
              <Input
                id="withdraw-upi"
                type="text"
                placeholder="yourname@upi"
                value={withdrawUpi}
                onChange={(e) => {
                  setWithdrawUpi(e.target.value);
                  if (withdrawErrors.upi)
                    setWithdrawErrors((p) => ({ ...p, upi: undefined }));
                }}
                data-ocid="profile.wallet.upi.input"
              />
              {withdrawErrors.upi && (
                <p
                  className="text-red-500 text-xs mt-1"
                  data-ocid="profile.wallet.upi.error_state"
                >
                  {withdrawErrors.upi}
                </p>
              )}
            </div>

            <p className="text-[11px] text-muted-foreground">
              Withdrawal will be processed within 24 hours after admin approval.
            </p>

            <div className="flex gap-3 pt-1">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setWithdrawOpen(false)}
                data-ocid="profile.wallet.cancel_button"
              >
                <X className="w-4 h-4 mr-1" />
                Cancel
              </Button>
              <Button
                className="flex-1"
                onClick={handleWithdraw}
                disabled={withdrawing}
                data-ocid="profile.wallet.submit_button"
              >
                {withdrawing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Submit Request"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
