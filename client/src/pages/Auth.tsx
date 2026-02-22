import * as React from "react";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowRight, ShieldCheck, Wallet, RefreshCw } from "lucide-react";

export default function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/20 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg z-10"
      >
        <div className="bg-card/40 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold font-display text-gradient mb-2">
              XspaceNG
            </h1>
            <p className="text-muted-foreground">
              Sell Gift Cards & Crypto, Buy Gadgets
            </p>
          </div>

          <div className="space-y-6 mb-8">
            <FeatureItem icon={ShieldCheck} title="Sell Gift Cards Instantly" desc="Convert your gift cards to cash at the best rates" />
            <FeatureItem icon={Wallet} title="Sell Crypto for Naira" desc="Sell your crypto and get paid to your bank" />
            <FeatureItem icon={RefreshCw} title="Shop Gadgets" desc="Browse and purchase quality gadgets at great prices" />
          </div>

          <Button 
            onClick={handleLogin}
            size="lg"
            className="w-full text-lg h-14 bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-lg shadow-primary/20 rounded-xl"
          >
            Sign In with Replit
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
          
          <p className="text-center text-xs text-muted-foreground mt-6">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="p-3 rounded-xl bg-primary/10 text-primary">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <h3 className="font-bold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{desc}</p>
      </div>
    </div>
  );
}
