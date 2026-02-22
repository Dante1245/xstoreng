import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Menu, X, LayoutDashboard, Wallet, ArrowLeftRight, History, ShieldCheck, Users, Settings, MessageSquare, LogOut, Smartphone, Bell, UserCircle, BadgeCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function MobileNav() {
  const [open, setOpen] = useState(false);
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
    { href: "/sales", label: "Dashboard", icon: LayoutDashboard },
    { href: "/sales/trades", label: "Active Sales", icon: MessageSquare },
    { href: "/profile", label: "My Profile", icon: UserCircle },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  const links = role === 'admin' ? adminLinks : role === 'sales_rep' ? salesLinks : customerLinks;

  return (
    <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-200/80 bg-white/80 backdrop-blur-xl sticky top-0 z-50 shadow-sm">
      <h1 className="text-xl font-bold font-display text-gradient">XspaceNG</h1>
      
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon">
            <Menu className="w-6 h-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="bg-white border-r-gray-200 p-0 w-72">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-2xl font-bold font-display text-gradient">Menu</h2>
            </div>
            
            <div className="flex-1 py-6 px-4 space-y-1.5">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = location === link.href;
                
                return (
                  <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
                    <div 
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer",
                        isActive 
                          ? "bg-primary/10 text-primary font-semibold" 
                          : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                      )}
                    >
                      <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "text-gray-400")} />
                      <span className="text-sm">{link.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-100">
              <Button 
                variant="destructive" 
                className="w-full justify-start gap-3"
                onClick={() => {
                  setOpen(false);
                  logout();
                }}
              >
                <LogOut className="w-5 h-5" />
                Logout
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
