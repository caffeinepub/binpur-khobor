import type { DeliveryPartner } from "@/backend.d";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useActor } from "@/hooks/useActor";
import type { Page } from "@/types";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Clock,
  LayoutDashboard,
  Truck,
  UserPlus,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

interface DeliveryLoginPageProps {
  setActivePage: (page: Page) => void;
}

type ExtendedActor = {
  getMyDeliveryPartnerProfile(): Promise<DeliveryPartner | null>;
};

export default function DeliveryLoginPage({
  setActivePage,
}: DeliveryLoginPageProps) {
  const { actor } = useActor();
  const [loading, setLoading] = useState(true);
  const [partner, setPartner] = useState<DeliveryPartner | null>(null);

  useEffect(() => {
    if (!actor) return;
    (async () => {
      setLoading(true);
      try {
        const p = await (
          actor as unknown as ExtendedActor
        ).getMyDeliveryPartnerProfile();
        setPartner(p ?? null);
      } catch {
        setPartner(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [actor]);

  const getStatus = () => {
    if (!partner) return "unregistered";
    if ("approved" in partner.status) return "approved";
    if ("pending" in partner.status) return "pending";
    if ("rejected" in partner.status) return "rejected";
    if ("suspended" in partner.status) return "suspended";
    return "unregistered";
  };

  const status = getStatus();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-8"
    >
      {/* Header */}
      <div className="sticky top-0 bg-gray-950/95 backdrop-blur z-10 flex items-center gap-3 px-4 py-3 border-b border-gray-800">
        <button
          type="button"
          onClick={() => setActivePage("home")}
          className="p-2 -ml-2 rounded-full hover:bg-gray-800 transition-colors"
          data-ocid="delivery_login.close_button"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <Truck className="w-5 h-5 text-amber-500" />
        <div>
          <h1 className="font-display font-bold text-lg text-white">
            Delivery Partner Portal
          </h1>
          <p className="text-xs text-gray-500">Binpur Khobor</p>
        </div>
      </div>

      <div className="px-4 pt-8 flex flex-col items-center">
        {/* Hero */}
        <div className="w-24 h-24 rounded-full bg-amber-500/10 border-2 border-amber-500/40 flex items-center justify-center mb-6">
          <Truck className="w-12 h-12 text-amber-500" />
        </div>
        <h2 className="font-display font-bold text-2xl text-white mb-2 text-center">
          Delivery Partner
        </h2>
        <p className="text-gray-400 text-sm text-center mb-8 max-w-xs">
          Join Binpur Khobor delivery network and earn money on every delivery.
        </p>

        {loading ? (
          <div className="w-full space-y-3">
            <Skeleton className="h-16 w-full rounded-2xl bg-gray-800" />
            <Skeleton className="h-12 w-full rounded-xl bg-gray-800" />
          </div>
        ) : (
          <>
            {status === "unregistered" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-4"
              >
                <div className="bg-gray-900 rounded-2xl border border-gray-800 p-5 text-center">
                  <UserPlus className="w-10 h-10 text-amber-500 mx-auto mb-3" />
                  <h3 className="font-display font-bold text-base text-white mb-1">
                    Not Registered Yet
                  </h3>
                  <p className="text-sm text-gray-400">
                    Register as a delivery partner to start earning ₹100–₹500
                    per day.
                  </p>
                </div>
                <Button
                  onClick={() => setActivePage("delivery-register")}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-base rounded-xl py-6"
                  data-ocid="delivery_login.register.button"
                >
                  Register as Delivery Partner
                </Button>
              </motion.div>
            )}

            {status === "pending" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-4"
              >
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-8 h-8 text-amber-500" />
                    <div>
                      <h3 className="font-display font-bold text-base text-white">
                        Application Pending
                      </h3>
                      <p className="text-xs text-amber-400">Under Review</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Hi{" "}
                    <span className="text-white font-semibold">
                      {partner?.fullName}
                    </span>
                    , your application is being reviewed by our admin. This
                    typically takes 24-48 hours.
                  </p>
                </div>
                <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 space-y-2">
                  {[
                    { label: "Phone", value: partner?.phone },
                    { label: "Vehicle", value: partner?.vehicleType },
                  ].map(({ label, value }) =>
                    value ? (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-gray-500">{label}</span>
                        <span className="text-white font-medium">{value}</span>
                      </div>
                    ) : null,
                  )}
                </div>
              </motion.div>
            )}

            {status === "approved" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-4"
              >
                <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle className="w-8 h-8 text-green-500" />
                    <div>
                      <h3 className="font-display font-bold text-base text-white">
                        Account Approved!
                      </h3>
                      <p className="text-xs text-green-400">
                        You are ready to deliver
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Welcome back,{" "}
                    <span className="text-white font-semibold">
                      {partner?.fullName}
                    </span>
                    ! Your account is active and verified.
                  </p>
                </div>
                <Button
                  onClick={() => setActivePage("delivery")}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-base rounded-xl py-6"
                  data-ocid="delivery_login.dashboard.button"
                >
                  <LayoutDashboard className="w-5 h-5 mr-2" />
                  Go to Dashboard
                </Button>
              </motion.div>
            )}

            {status === "rejected" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full space-y-4"
              >
                <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <XCircle className="w-8 h-8 text-red-500" />
                    <div>
                      <h3 className="font-display font-bold text-base text-white">
                        Application Rejected
                      </h3>
                      <p className="text-xs text-red-400">
                        Not approved by admin
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Your application was rejected. You may re-register with
                    correct documents.
                  </p>
                </div>
                <Button
                  onClick={() => setActivePage("delivery-register")}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-base rounded-xl py-6"
                  data-ocid="delivery_login.reregister.button"
                >
                  Re-Register
                </Button>
              </motion.div>
            )}

            {status === "suspended" && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full"
              >
                <div className="bg-gray-800 border border-gray-700 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <AlertCircle className="w-8 h-8 text-gray-400" />
                    <div>
                      <h3 className="font-display font-bold text-base text-white">
                        Account Suspended
                      </h3>
                      <p className="text-xs text-gray-500">Contact support</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-400">
                    Your account has been suspended. Please contact{" "}
                    <span className="text-amber-400">
                      support@binpurkhobor.in
                    </span>{" "}
                    for assistance.
                  </p>
                </div>
              </motion.div>
            )}
          </>
        )}

        {/* Perks Section */}
        <div className="w-full mt-8">
          <h3 className="font-display font-bold text-sm text-gray-500 uppercase tracking-wide mb-3">
            Why deliver with us?
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                icon: "₹",
                title: "Daily Payouts",
                desc: "Earn daily, withdraw anytime",
              },
              {
                icon: "🕐",
                title: "Flexible Hours",
                desc: "Work as per your schedule",
              },
              {
                icon: "📍",
                title: "Local Routes",
                desc: "Deliver near your area",
              },
              {
                icon: "🏆",
                title: "Top Earner Bonus",
                desc: "Extra rewards for top partners",
              },
            ].map((p) => (
              <div
                key={p.title}
                className="bg-gray-900 rounded-xl border border-gray-800 p-3"
              >
                <span className="text-2xl">{p.icon}</span>
                <p className="font-semibold text-sm text-white mt-1.5">
                  {p.title}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
