import { Outlet, Link, useLocation } from "react-router-dom";
import { Home, Search, PlusCircle, User, Settings } from "lucide-react";
import { useLang } from "@/lib/LanguageContext";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import AboutModal from "@/components/shared/AboutModal";
import UserAvatar from "@/components/shared/UserAvatar";

export default function AppLayout() {
  const location = useLocation();
  const { t, toggleLang } = useLang();
  const [showAbout, setShowAbout] = useState(false);

  const { data: user } = useQuery({
    queryKey: ["me"],
    queryFn: () => base44.auth.me(),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ["myProfile", user?.email],
    queryFn: () => base44.entities.UserProfile.filter({ user_email: user.email }),
    enabled: !!user?.email,
  });

  const profile = profiles[0];
  const isParent = profile?.role === "parent";

  // Show "Request" nav item only for parents
  const navItems = [
    { path: "/", icon: Home, label: t.navHome },
    { path: "/browse", icon: Search, label: t.navBrowse },
    ...(isParent ? [{ path: "/new-request", icon: PlusCircle, label: t.navRequest }] : []),
    { path: "/profile", icon: User, label: t.navProfile },
    { path: "/settings", icon: Settings, label: t.navSettings },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-lg border-b border-border px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <button onClick={() => setShowAbout(true)} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">N</span>
            </div>
            <span className="font-heading font-bold text-lg text-foreground">NeighborMate</span>
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAbout(true)}
              className="text-xs font-semibold border border-border rounded-lg px-3 py-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              אודות
            </button>
            <button
              onClick={toggleLang}
              className="text-xs font-semibold border border-border rounded-lg px-3 py-1.5 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              {t.langSwitch}
            </button>
            <Link to="/profile" className="hover:opacity-80 transition-opacity">
              <UserAvatar name={profile?.display_name} photoUrl={profile?.photo_url} size="sm" />
            </Link>
          </div>
          <AboutModal open={showAbout} onClose={() => setShowAbout(false)} />
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 pb-20">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <Outlet />
        </div>
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border">
        <div className="max-w-2xl mx-auto flex justify-around items-center py-2">
          {navItems.map(({ path, icon: Icon, label }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-colors ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}