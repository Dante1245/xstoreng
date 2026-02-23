import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  Menu,
  BarChart3,
  ShoppingBag,
  DollarSign,
  Users,
  Wallet,
  Smartphone,
  LogOut,
  ArrowLeft,
  Coins,
  MessageSquare,
  ShieldCheck,
  Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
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
    <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-800 bg-gray-900 sticky top-0 z-50 shadow-lg" data-testid="admin-mobile-nav">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-red-600 flex items-center justify-center">
          <ShieldCheck className="w-3.5 h-3.5 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold font-display text-white">XspaceNG</h1>
          <p className="text-[9px] text-gray-400 font-medium uppercase tracking-wider -mt-0.5">
            {isAdmin ? "Admin" : "Sales"}
          </p>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="text-white hover:bg-gray-800" data-testid="admin-menu-btn">
            <Menu className="w-6 h-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="bg-gray-900 border-r-gray-800 p-0 w-72">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b border-gray-800">
              <h2 className="text-xl font-bold font-display text-white">{isAdmin ? "Admin Menu" : "Sales Menu"}</h2>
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
                          ? "bg-red-600 text-white font-semibold"
                          : "text-gray-400 hover:bg-gray-800 hover:text-white"
                      )}
                    >
                      <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-gray-500")} />
                      <span className="text-sm">{link.label}</span>
                    </div>
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-gray-800 space-y-2">
              <Link href="/dashboard" onClick={() => setOpen(false)}>
                <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:bg-gray-800 hover:text-white cursor-pointer transition-colors text-sm">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to App</span>
                </div>
              </Link>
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
