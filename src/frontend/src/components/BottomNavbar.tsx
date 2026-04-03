import type { Page } from "@/types";
import { Film, Home, Package, PlusCircle, User } from "lucide-react";
import { toast } from "sonner";

interface BottomNavbarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
  setCreateOpen: (open: boolean) => void;
}

export default function BottomNavbar({
  activePage,
  setActivePage,
  setCreateOpen,
}: BottomNavbarProps) {
  const comingSoon = (label: string) => toast.info(`${label} coming soon!`);

  return (
    <nav className="flex items-center justify-around px-2 py-2 bg-card border-t border-border flex-shrink-0">
      <button
        type="button"
        onClick={() => setActivePage("home")}
        className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
          activePage === "home" ? "text-primary" : "text-muted-foreground"
        }`}
        data-ocid="bottomnav.home.tab"
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] font-semibold">Home</span>
      </button>

      <button
        type="button"
        onClick={() => comingSoon("Reels")}
        className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
          activePage === "reels" ? "text-primary" : "text-muted-foreground"
        }`}
        data-ocid="bottomnav.reels.tab"
      >
        <Film className="w-5 h-5" />
        <span className="text-[10px] font-semibold">Reels</span>
      </button>

      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        className="w-12 h-12 rounded-full gradient-orange flex items-center justify-center shadow-lg -mt-5"
        aria-label="Create"
        data-ocid="bottomnav.create.button"
      >
        <PlusCircle className="w-6 h-6 text-white" />
      </button>

      <button
        type="button"
        onClick={() => comingSoon("Orders")}
        className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
          activePage === "orders" ? "text-primary" : "text-muted-foreground"
        }`}
        data-ocid="bottomnav.orders.tab"
      >
        <Package className="w-5 h-5" />
        <span className="text-[10px] font-semibold">Orders</span>
      </button>

      <button
        type="button"
        onClick={() => setActivePage("profile")}
        className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors min-w-[56px] ${
          activePage === "profile" ? "text-primary" : "text-muted-foreground"
        }`}
        data-ocid="bottomnav.profile.tab"
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] font-semibold">Profile</span>
      </button>
    </nav>
  );
}
