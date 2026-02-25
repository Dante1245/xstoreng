import React, { Suspense } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { CartProvider } from "@/hooks/use-cart";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import AuthPage from "@/pages/Auth";
import NotFound from "@/pages/not-found";

const LoginPage = React.lazy(() => import("@/pages/Login"));
const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const TradePage = React.lazy(() => import("@/pages/Trade"));
const WalletPage = React.lazy(() => import("@/pages/Wallet"));
const AdminPageLazy = React.lazy(() => import("@/pages/Admin"));
const GadgetsPage = React.lazy(() => import("@/pages/Gadgets"));
const SellGadgetPage = React.lazy(() => import("@/pages/SellGadget"));
const GadgetDetailPage = React.lazy(() => import("@/pages/GadgetDetail"));
const NotificationsPage = React.lazy(() => import("@/pages/Notifications"));
const HistoryPage = React.lazy(() => import("@/pages/History"));
const ProfilePage = React.lazy(() => import("@/pages/Profile"));
const CartPage = React.lazy(() => import("@/pages/Cart"));
const CheckoutPage = React.lazy(() => import("@/pages/Checkout"));
const OrdersPage = React.lazy(() => import("@/pages/Orders"));

const AdminOverview = () => <AdminPageLazy section="overview" />;
const AdminSales = () => <AdminPageLazy section="sales" />;
const AdminRates = () => <AdminPageLazy section="rates" />;
const AdminGadgets = () => <AdminPageLazy section="gadgets" />;
const AdminWithdrawals = () => <AdminPageLazy section="withdrawals" />;
const AdminUsers = () => <AdminPageLazy section="users" />;
const AdminWallets = () => <AdminPageLazy section="wallets" />;
const AdminSettings = () => <AdminPageLazy section="settings" />;

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50/30">
        <div className="loader-3d-container">
          <div className="loader-3d-cube">
            <div className="face face-front shadow-lg">
              <span className="text-white font-bold text-lg font-display">X</span>
            </div>
            <div className="face face-back shadow-lg" />
            <div className="face face-left shadow-lg" />
            <div className="face face-right shadow-lg" />
          </div>
        </div>
        <div className="loader-3d-dots mt-6">
          <span /><span /><span />
        </div>
        <p className="text-sm text-gray-400 mt-4 font-medium">Loading XspaceNG...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function AdminProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950">
        <div className="loader-3d-container">
          <div className="loader-3d-cube">
            <div className="face face-front shadow-lg">
              <span className="text-white font-bold text-lg font-display">X</span>
            </div>
            <div className="face face-back shadow-lg" />
            <div className="face face-left shadow-lg" />
            <div className="face face-right shadow-lg" />
          </div>
        </div>
        <div className="loader-3d-dots mt-6">
          <span /><span /><span />
        </div>
        <p className="text-sm text-gray-400 mt-4 font-medium">Loading Admin...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  const role = user?.role || 'customer';
  if (role !== 'admin' && role !== 'sales_rep') {
    return <Redirect to="/dashboard" />;
  }

  return <Component />;
}

const SuspenseFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50/30">
    <div className="loader-3d-container">
      <div className="loader-3d-cube">
        <div className="face face-front shadow-lg">
          <span className="text-white font-bold text-lg font-display">X</span>
        </div>
        <div className="face face-back shadow-lg" />
        <div className="face face-left shadow-lg" />
        <div className="face face-right shadow-lg" />
      </div>
    </div>
    <div className="loader-3d-dots mt-6">
      <span /><span /><span />
    </div>
    <p className="text-sm text-gray-400 mt-4 font-medium">Loading XspaceNG...</p>
  </div>
);

function Router() {
  return (
    <Suspense fallback={<SuspenseFallback />}>
    <Switch>
      <Route path="/" component={AuthPage} />
      <Route path="/login">
        <LoginPage />
      </Route>
      
      {/* Protected User Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/trade">
        <ProtectedRoute component={TradePage} />
      </Route>
      <Route path="/wallet">
        <ProtectedRoute component={WalletPage} />
      </Route>
      <Route path="/gadgets">
        <ProtectedRoute component={GadgetsPage} />
      </Route>
      <Route path="/gadgets/sell">
        <ProtectedRoute component={SellGadgetPage} />
      </Route>
      <Route path="/gadgets/:id">
        <ProtectedRoute component={GadgetDetailPage} />
      </Route>
      <Route path="/history">
        <ProtectedRoute component={HistoryPage} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={ProfilePage} />
      </Route>
      <Route path="/cart">
        <ProtectedRoute component={CartPage} />
      </Route>
      <Route path="/checkout">
        <ProtectedRoute component={CheckoutPage} />
      </Route>
      <Route path="/orders">
        <ProtectedRoute component={OrdersPage} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={NotificationsPage} />
      </Route>

      {/* Admin Panel (Separate Site) */}
      <Route path="/admin">
        <AdminProtectedRoute component={AdminOverview} />
      </Route>
      <Route path="/admin/sales">
        <AdminProtectedRoute component={AdminSales} />
      </Route>
      <Route path="/admin/rates">
        <AdminProtectedRoute component={AdminRates} />
      </Route>
      <Route path="/admin/gadgets">
        <AdminProtectedRoute component={AdminGadgets} />
      </Route>
      <Route path="/admin/withdrawals">
        <AdminProtectedRoute component={AdminWithdrawals} />
      </Route>
      <Route path="/admin/users">
        <AdminProtectedRoute component={AdminUsers} />
      </Route>
      <Route path="/admin/wallets">
        <AdminProtectedRoute component={AdminWallets} />
      </Route>
      <Route path="/admin/settings">
        <AdminProtectedRoute component={AdminSettings} />
      </Route>

      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <CartProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </CartProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
