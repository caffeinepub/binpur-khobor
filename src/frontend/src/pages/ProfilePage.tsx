import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import type { Page } from "@/types";
import {
  Bell,
  ChevronRight,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Settings,
  Star,
  User as UserIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

interface ProfilePageProps {
  setActivePage: (page: Page) => void;
  isAdmin?: boolean;
  userName?: string;
}

export default function ProfilePage({
  setActivePage,
  isAdmin,
  userName,
}: ProfilePageProps) {
  const { clear } = useInternetIdentity();

  const displayName = userName || "User";
  const initials = displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    clear();
    toast.success("Logged out successfully");
  };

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
        </div>
      </div>

      <div className="px-4 -mt-5 space-y-4">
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
    </motion.div>
  );
}
