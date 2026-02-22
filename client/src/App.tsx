import React, { Suspense } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import AuthPage from "@/pages/Auth";
import NotFound from "@/pages/not-found";

const Dashboard = React.lazy(() => import("@/pages/Dashboard"));
const TradePage = React.lazy(() => import("@/pages/Trade"));
const WalletPage = React.lazy(() => import("@/pages/Wallet"));
const AdminPage = React.lazy(() => import("@/pages/Admin"));
const GadgetsPage = React.lazy(() => import("@/pages/Gadgets"));
const SellGadgetPage = React.lazy(() => import("@/pages/SellGadget"));
const GadgetDetailPage = React.lazy(() => import("@/pages/GadgetDetail"));
const NotificationsPage = React.lazy(() => import("@/pages/Notifications"));
const HistoryPage = React.lazy(() => import("@/pages/History"));
const ProfilePage = React.lazy(() => import("@/pages/Profile"));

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
    return <Redirect to="/" />;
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
      
      {/* Protected Routes */}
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
      <Route path="/notifications">
        <ProtectedRoute component={NotificationsPage} />
      </Route>

      {/* Admin/Sales Routes */}
      <Route path="/admin">
        <ProtectedRoute component={AdminPage} />
      </Route>
      <Route path="/admin/trades">
        <ProtectedRoute component={AdminPage} />
      </Route>
      <Route path="/sales">
        <ProtectedRoute component={AdminPage} />
      </Route>
      <Route path="/sales/trades">
        <ProtectedRoute component={AdminPage} />
      </Route>

      <Route component={NotFound} />
    </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
