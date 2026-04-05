import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import type { Page } from "@/types";
import {
  Bell,
  Gift,
  LogOut,
  MessageCircle,
  MoreVertical,
  Package,
  Star,
  Store,
  Truck,
} from "lucide-react";
import { toast } from "sonner";

interface TopNavbarProps {
  setActivePage: (page: Page) => void;
  isAdmin?: boolean;
  userName?: string;
}

export default function TopNavbar({
  setActivePage,
  isAdmin,
  // userName reserved for future use
}: TopNavbarProps) {
  const { clear } = useInternetIdentity();

  const handleLogout = () => {
    clear();
    toast.success("Logged out successfully");
  };

  const comingSoon = () => toast.info("Coming soon!");

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-card border-b border-border flex-shrink-0">
      {/* Left: Notifications */}
      <button
        type="button"
        className="relative p-2 rounded-full hover:bg-muted transition-colors"
        aria-label="Notifications"
        onClick={comingSoon}
        data-ocid="topnav.notifications.button"
      >
        <Bell className="w-6 h-6 text-foreground" />
        <span className="absolute top-0.5 right-0.5 w-4 h-4 gradient-orange text-white text-[9px] font-black rounded-full flex items-center justify-center">
          3
        </span>
      </button>

      {/* Center: Logo */}
      <button
        type="button"
        className="flex items-center gap-1.5"
        onClick={() => setActivePage("home")}
        data-ocid="topnav.logo.button"
      >
        <span className="font-display font-black text-xl text-gradient-orange tracking-tight">
          Binpur Khobor
        </span>
        {isAdmin && <Star className="w-4 h-4 fill-amber-400 text-amber-400" />}
      </button>

      {/* Right: Icons + Menu */}
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="Messages"
          onClick={() => setActivePage("chat")}
          data-ocid="topnav.chat.button"
        >
          <MessageCircle className="w-5 h-5 text-foreground" />
        </button>
        <button
          type="button"
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="My Orders"
          onClick={() => setActivePage("orders")}
          data-ocid="topnav.orders.button"
        >
          <Package className="w-5 h-5 text-foreground" />
        </button>
        <button
          type="button"
          className="p-2 rounded-full hover:bg-muted transition-colors"
          aria-label="Delivery Partner"
          onClick={() => setActivePage("delivery-login")}
          data-ocid="topnav.delivery.button"
        >
          <Truck className="w-5 h-5 text-foreground" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="p-2 rounded-full hover:bg-muted transition-colors"
              aria-label="More options"
              data-ocid="topnav.menu.open_modal_button"
            >
              <MoreVertical className="w-5 h-5 text-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={comingSoon}
              data-ocid="topnav.become_seller.button"
            >
              <Store className="w-4 h-4 mr-2" />
              Become a Seller
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={comingSoon}
              data-ocid="topnav.refer.button"
            >
              <Gift className="w-4 h-4 mr-2" />
              Refer &amp; Earn
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={handleLogout}
              className="text-red-600 focus:text-red-600"
              data-ocid="topnav.logout.button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
