import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  History, 
  LogOut, 
  ShieldCheck,
  MessageSquare,
  Smartphone,
  Bell,
  UserCircle,
  BadgeCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  
  const role = user?.role || "customer";

  const customerLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/trade", label: "Sell Cards/Crypto", icon: ArrowLeftRight },
    { href: "/gadgets", label: "Buy Gadgets", icon: Smartphone },
    { href: "/wallet", label: "Wallet", icon: Wallet },
    { href: "/history", label: "History", icon: History },
    { href: "/profile", label: "My Profile", icon: UserCircle },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  const adminLinks = [
    { href: "/admin", label: "Admin Panel", icon: ShieldCheck },
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/gadgets", label: "Buy Gadgets", icon: Smartphone },
    { href: "/wallet", label: "Wallet", icon: Wallet },
    { href: "/history", label: "History", icon: History },
    { href: "/profile", label: "My Profile", icon: UserCircle },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  const salesLinks = [
    { href: "/sales", label: "Sales Dashboard", icon: LayoutDashboard },
    { href: "/sales/trades", label: "Active Sales", icon: MessageSquare },
    { href: "/profile", label: "My Profile", icon: UserCircle },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  const links = role === 'admin' ? adminLinks : role === 'sales_rep' ? salesLinks : customerLinks;

  return (
    <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200/80 h-screen sticky top-0 shadow-sm">
      <div className="p-6 border-b border-gray-100">
        <h1 className="text-2xl font-bold font-display text-gradient">
          XspaceNG
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-medium">
          Sell & Shop
        </p>
      </div>

      <div className="flex-1 py-6 px-4 space-y-1.5 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div 
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group relative overflow-hidden",
                  isActive 
                    ? "bg-primary/10 text-primary font-semibold shadow-sm shadow-primary/10" 
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full" />
                )}
                <Icon className={cn("w-5 h-5 transition-all duration-200", isActive ? "text-primary" : "text-gray-400 group-hover:text-gray-700 group-hover:scale-110")} />
                <span className="text-sm">{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-100">
        <Link href="/profile">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
            <div className="relative">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400 flex items-center justify-center text-xs font-bold text-white shadow-md shadow-blue-200 shine-effect overflow-hidden">
                {(user as any)?.profilePhoto ? (
                  <img src={(user as any).profilePhoto} alt="" className="w-full h-full object-cover" />
                ) : user?.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  user?.firstName?.[0] || 'U'
                )}
              </div>
              {(user as any)?.emailVerified && (user as any)?.phoneVerified && (
                <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center border border-white">
                  <BadgeCheck className="w-3.5 h-3.5 text-white" />
                </div>
              )}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-800 truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-400 capitalize">{role}</p>
            </div>
          </div>
        </Link>
        
        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all duration-200 text-sm group"
        >
          <LogOut className="w-5 h-5 group-hover:scale-110 transition-transform duration-200" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
