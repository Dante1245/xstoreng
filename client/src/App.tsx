import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";

import AuthPage from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import TradePage from "@/pages/Trade";
import WalletPage from "@/pages/Wallet";
import AdminPage from "@/pages/Admin";
import GadgetsPage from "@/pages/Gadgets";
import SellGadgetPage from "@/pages/SellGadget";
import GadgetDetailPage from "@/pages/GadgetDetail";
import NotificationsPage from "@/pages/Notifications";
import HistoryPage from "@/pages/History";
import ProfilePage from "@/pages/Profile";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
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

function Router() {
  return (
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
