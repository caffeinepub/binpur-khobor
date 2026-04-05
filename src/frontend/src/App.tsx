import BottomNavbar from "@/components/BottomNavbar";
import CreateModal from "@/components/CreateModal";
import TopNavbar from "@/components/TopNavbar";
import { Toaster } from "@/components/ui/sonner";
import { useActor } from "@/hooks/useActor";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import AdminPage from "@/pages/AdminPage";
import ChatPage from "@/pages/ChatPage";
import DeliveryDashboard from "@/pages/DeliveryDashboard";
import DeliveryLoginPage from "@/pages/DeliveryLoginPage";
import DeliveryRegisterPage from "@/pages/DeliveryRegisterPage";
import FoodPage from "@/pages/FoodPage";
import HelpPage from "@/pages/HelpPage";
import HomePage from "@/pages/HomePage";
import LoginPage from "@/pages/LoginPage";
import OrdersPage from "@/pages/OrdersPage";
import ProfilePage from "@/pages/ProfilePage";
import ReelsPage from "@/pages/ReelsPage";
import SignupPage from "@/pages/SignupPage";
import StorePage from "@/pages/StorePage";
import type { Page } from "@/types";
import type { Principal } from "@icp-sdk/core/principal";
import { useCallback, useEffect, useState } from "react";

type AuthView = "login" | "signup" | "help";

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { actor } = useActor();
  const [activePage, setActivePage] = useState<Page>("home");
  const [createOpen, setCreateOpen] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userName, setUserName] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [chatRecipient, setChatRecipient] = useState<Principal | null>(null);

  const loadProfile = useCallback(async () => {
    if (!actor || !identity) return;
    setProfileLoading(true);
    try {
      const [profile, adminStatus] = await Promise.all([
        actor.getCallerUserProfile(),
        actor.isCallerAdmin(),
      ]);
      setIsAdmin(adminStatus);
      if (profile) {
        setHasProfile(true);
        setUserName(profile.name);
      } else {
        setHasProfile(false);
      }
    } catch {
      setHasProfile(false);
    } finally {
      setProfileLoading(false);
    }
  }, [actor, identity]);

  useEffect(() => {
    if (identity && actor) {
      void loadProfile();
    } else if (!identity && !isInitializing) {
      setHasProfile(null);
      setIsAdmin(false);
      setUserName("");
    }
  }, [identity, actor, isInitializing, loadProfile]);

  const handleMessageUser = useCallback((userId: Principal) => {
    setChatRecipient(userId);
    setActivePage("chat");
  }, []);

  // Show loading while initializing
  if (isInitializing) {
    return (
      <div className="flex justify-center bg-gray-950 min-h-screen">
        <div className="w-full max-w-[430px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl gradient-orange flex items-center justify-center">
              <span className="font-display font-black text-white text-2xl">
                BK
              </span>
            </div>
            <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  // Not logged in — show auth screens
  if (!identity) {
    return (
      <div className="flex justify-center bg-gray-950 min-h-screen">
        <div className="w-full max-w-[430px]">
          {authView === "login" && (
            <LoginPage
              onShowSignup={() => setAuthView("signup")}
              onShowHelp={() => setAuthView("help")}
            />
          )}
          {authView === "signup" && (
            <SignupPage onBackToLogin={() => setAuthView("login")} />
          )}
          {authView === "help" && (
            <HelpPage onBackToLogin={() => setAuthView("login")} />
          )}
        </div>
        <Toaster richColors position="top-center" />
      </div>
    );
  }

  // Logged in but profile loading
  if (profileLoading || hasProfile === null) {
    return (
      <div className="flex justify-center bg-gray-950 min-h-screen">
        <div className="w-full max-w-[430px] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-2xl gradient-orange flex items-center justify-center">
              <span className="font-display font-black text-white text-2xl">
                BK
              </span>
            </div>
            <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-amber-400 text-sm">Setting up your account...</p>
          </div>
        </div>
      </div>
    );
  }

  // Logged in but no profile yet — show signup/profile creation
  if (!hasProfile) {
    return (
      <div className="flex justify-center bg-gray-950 min-h-screen">
        <div className="w-full max-w-[430px]">
          <SignupPage
            onBackToLogin={() => {}}
            onProfileCreated={(name) => {
              setUserName(name);
              setHasProfile(true);
            }}
          />
        </div>
        <Toaster richColors position="top-center" />
      </div>
    );
  }

  // Fully authenticated — show app
  const renderPage = () => {
    switch (activePage) {
      case "home":
        return (
          <HomePage
            setActivePage={setActivePage}
            isAdmin={isAdmin}
            userName={userName}
          />
        );
      case "reels":
        return <ReelsPage />;
      case "store":
        return <StorePage />;
      case "food":
        return <FoodPage />;
      case "profile":
        return (
          <ProfilePage
            setActivePage={setActivePage}
            isAdmin={isAdmin}
            userName={userName}
            onMessageUser={handleMessageUser}
          />
        );
      case "orders":
        return <OrdersPage setActivePage={setActivePage} />;
      case "delivery":
        return <DeliveryDashboard setActivePage={setActivePage} />;
      case "delivery-login":
        return <DeliveryLoginPage setActivePage={setActivePage} />;
      case "delivery-register":
        return <DeliveryRegisterPage setActivePage={setActivePage} />;
      case "admin":
        return <AdminPage setActivePage={setActivePage} />;
      case "chat":
        return (
          <ChatPage
            setActivePage={setActivePage}
            initialRecipient={chatRecipient}
            onClearRecipient={() => setChatRecipient(null)}
          />
        );
      default:
        return (
          <HomePage
            setActivePage={setActivePage}
            isAdmin={isAdmin}
            userName={userName}
          />
        );
    }
  };

  return (
    <div className="flex justify-center bg-gray-950 h-screen overflow-hidden">
      <div className="w-full max-w-[430px] bg-background h-full flex flex-col shadow-2xl relative">
        <TopNavbar
          setActivePage={setActivePage}
          isAdmin={isAdmin}
          userName={userName}
        />
        <main
          className={`flex-1 hide-scrollbar ${
            activePage === "reels" ? "overflow-hidden" : "overflow-y-auto"
          }`}
        >
          {renderPage()}
        </main>
        <BottomNavbar
          activePage={activePage}
          setActivePage={setActivePage}
          setCreateOpen={setCreateOpen}
        />
        <CreateModal open={createOpen} setOpen={setCreateOpen} />
      </div>
      <Toaster richColors position="top-center" />
    </div>
  );
}
