import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  BarChart3,
  ShoppingBag,
  DollarSign,
  Users,
  Wallet,
  Smartphone,
  LogOut,
  ArrowLeft,
  Coins,
  BadgeCheck,
  MessageSquare,
  ShieldCheck,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const role = user?.role || "customer";
  const isAdmin = role === "admin";

  const adminLinks = [
    { href: "/admin", label: "Overview", icon: BarChart3 },
    { href: "/admin/sales", label: "Manage Sales", icon: ShoppingBag },
    { href: "/admin/rates", label: "Exchange Rates", icon: DollarSign },
    { href: "/admin/gadgets", label: "Gadgets", icon: Smartphone },
    { href: "/admin/withdrawals", label: "Withdrawals", icon: Wallet },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/wallets", label: "Crypto Wallets", icon: Coins },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const salesLinks = [
    { href: "/admin", label: "Sales Dashboard", icon: BarChart3 },
    { href: "/admin/sales", label: "Active Sales", icon: MessageSquare },
  ];

  const links = isAdmin ? adminLinks : salesLinks;

  return (
    <div className="hidden md:flex flex-col w-64 bg-gray-900 h-screen sticky top-0 shadow-xl" data-testid="admin-sidebar">
      <div className="p-6 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-display text-white">
              XspaceNG
            </h1>
            <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">
              {isAdmin ? "Admin Panel" : "Sales Panel"}
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;

          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group relative",
                  isActive
                    ? "bg-red-600 text-white font-semibold shadow-lg shadow-red-900/30"
                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                )}
                data-testid={`admin-nav-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <Icon className={cn("w-5 h-5 transition-all duration-200", isActive ? "text-white" : "text-gray-500 group-hover:text-gray-300")} />
                <span className="text-sm">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-800 space-y-2">
        <Link href="/dashboard">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white cursor-pointer transition-colors text-sm" data-testid="admin-nav-back-to-app">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to App</span>
          </div>
        </Link>

        <div className="flex items-center gap-3 px-4 py-3 rounded-xl">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-red-500 to-red-400 flex items-center justify-center text-xs font-bold text-white shadow-md overflow-hidden">
              {(user as any)?.profilePhoto ? (
                <img src={(user as any).profilePhoto} alt="" className="w-full h-full object-cover" />
              ) : user?.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                user?.firstName?.[0] || "U"
              )}
            </div>
            {(user as any)?.emailVerified && (user as any)?.phoneVerified && (
              <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center border-2 border-gray-900">
                <BadgeCheck className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <div className="overflow-hidden flex-1">
            <p className="text-sm font-semibold text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-gray-500 capitalize">{role}</p>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-red-400 hover:bg-red-900/30 hover:text-red-300 rounded-xl transition-all duration-200 text-sm group"
          data-testid="admin-logout-btn"
        >
          <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
