import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { 
  LayoutDashboard, 
  Wallet, 
  ArrowLeftRight, 
  History, 
  LogOut, 
  Settings,
  ShieldCheck,
  Users,
  MessageSquare,
  Smartphone
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  
  const role = user?.role || "customer";

  const customerLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/trade", label: "Trade Now", icon: ArrowLeftRight },
    { href: "/gadgets", label: "Buy Gadgets", icon: Smartphone },
    { href: "/wallet", label: "Wallet", icon: Wallet },
    { href: "/history", label: "History", icon: History },
  ];

  const adminLinks = [
    { href: "/admin", label: "Admin Overview", icon: ShieldCheck },
    { href: "/admin/trades", label: "Manage Trades", icon: ArrowLeftRight },
    { href: "/admin/users", label: "Manage Users", icon: Users },
    { href: "/admin/rates", label: "Exchange Rates", icon: Settings },
  ];

  const salesLinks = [
    { href: "/sales", label: "Sales Dashboard", icon: LayoutDashboard },
    { href: "/sales/trades", label: "Active Trades", icon: MessageSquare },
  ];

  const links = role === 'admin' ? adminLinks : role === 'sales_rep' ? salesLinks : customerLinks;

  return (
    <div className="hidden md:flex flex-col w-64 bg-card border-r border-border h-screen sticky top-0">
      <div className="p-6 border-b border-border/50">
        <h1 className="text-2xl font-bold font-display text-gradient">
          XexchangeNG
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-medium">
          Premium Crypto Trading
        </p>
      </div>

      <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href;
          
          return (
            <Link key={link.href} href={link.href}>
              <div 
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group",
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                <span>{link.label}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border/50">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-xs font-bold text-white">
            {user?.firstName?.[0] || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted-foreground capitalize">{role}</p>
          </div>
        </div>
        
        <button 
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
