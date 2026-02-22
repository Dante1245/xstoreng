import * as React from "react";
import { useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { 
  ArrowRight, ShieldCheck, Wallet, Smartphone, 
  CreditCard, Zap, TrendingUp, CheckCircle2,
  ChevronDown, Star, Users, Clock, Lock, Mail
} from "lucide-react";
import { SiGoogle, SiApple } from "react-icons/si";
import { useRates } from "@/hooks/use-rates";

export default function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const authRef = useRef<HTMLDivElement>(null);
  const { data: rates } = useRates();

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const scrollToAuth = () => {
    authRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  if (isLoading) return null;

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold font-display text-gradient" data-testid="text-logo">XspaceNG</h1>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">How It Works</a>
            <a href="#rates" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Rates</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleLogin} className="text-sm" data-testid="button-sign-in-nav">
              Sign In
            </Button>
            <Button onClick={handleLogin} className="bg-primary text-primary-foreground hover:bg-primary/90 text-sm" data-testid="button-get-started-nav">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[10%] left-[-5%] w-[50%] h-[50%] bg-primary/15 rounded-full blur-[150px]" />
          <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] bg-accent/15 rounded-full blur-[150px]" />
          <div className="absolute top-[40%] right-[20%] w-[20%] h-[20%] bg-blue-500/10 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8">
                <Zap className="w-4 h-4" />
                Nigeria's Trusted Platform
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold font-display leading-tight mb-6">
                Sell Gift Cards &{" "}
                <span className="text-gradient">Crypto</span>
                <br />
                Buy Quality{" "}
                <span className="text-gradient">Gadgets</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                Convert your gift cards and cryptocurrency to Naira instantly at the best rates, 
                or shop for quality gadgets — all in one secure platform.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
            >
              <Button
                onClick={handleLogin}
                size="lg"
                className="h-14 px-8 text-lg bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-lg shadow-primary/20 rounded-xl"
                data-testid="button-get-started-hero"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={scrollToAuth}
                className="h-14 px-8 text-lg border-border/50 hover:bg-muted/50 rounded-xl"
                data-testid="button-learn-more"
              >
                Learn More
                <ChevronDown className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <span>10,000+ Users</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span>4.9/5 Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-green-500" />
                <span>Bank-Level Security</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-accent" />
                <span>Fast Payouts</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4" data-testid="text-features-title">
              Everything You Need, One Platform
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Whether you're selling gift cards, converting crypto, or shopping for gadgets — we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={CreditCard}
              title="Sell Gift Cards"
              description="Sell your iTunes, Amazon, Steam, Google Play and other gift cards at the best Naira rates. Get paid instantly to your wallet."
              gradient="from-purple-500/20 to-pink-500/20"
              iconColor="text-purple-400"
              testId="card-feature-giftcard"
            />
            <FeatureCard
              icon={TrendingUp}
              title="Sell Cryptocurrency"
              description="Convert your Bitcoin, Ethereum, USDT and other crypto to Naira. Competitive rates updated in real-time."
              gradient="from-orange-500/20 to-yellow-500/20"
              iconColor="text-orange-400"
              testId="card-feature-crypto"
            />
            <FeatureCard
              icon={Smartphone}
              title="Buy Quality Gadgets"
              description="Shop for iPhones, MacBooks, Samsung devices and more. All gadgets verified and priced competitively in Naira."
              gradient="from-blue-500/20 to-cyan-500/20"
              iconColor="text-blue-400"
              testId="card-feature-gadgets"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4" data-testid="text-how-it-works-title">
              How It Works
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Get started in minutes. It's simple, fast, and secure.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StepCard number={1} title="Create Account" description="Sign up with Google, Apple, or your email. It takes less than a minute." />
            <StepCard number={2} title="Choose Action" description="Select whether you want to sell gift cards, sell crypto, or shop for gadgets." />
            <StepCard number={3} title="Submit & Verify" description="Upload your gift card or crypto details. Our team verifies within minutes." />
            <StepCard number={4} title="Get Paid" description="Receive Naira directly to your wallet. Withdraw to your bank anytime." />
          </div>
        </div>
      </section>

      {/* Live Rates Preview */}
      <section id="rates" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4">
              Best Rates, Always
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              We offer some of the most competitive rates for gift cards and cryptocurrency in Nigeria.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {rates && rates.length > 0 ? (
              rates.slice(0, 8).map((rate) => (
                <RatePreviewCard key={rate.id} asset={rate.assetName} buyRate={`₦${Number(rate.buyRate).toLocaleString()}`} />
              ))
            ) : (
              <>
                <RatePreviewCard asset="Bitcoin" buyRate="Best rates" />
                <RatePreviewCard asset="Ethereum" buyRate="Best rates" />
                <RatePreviewCard asset="iTunes" buyRate="Best rates" />
                <RatePreviewCard asset="Amazon" buyRate="Best rates" />
              </>
            )}
          </div>

          <p className="text-center text-sm text-muted-foreground mt-8">
            Rates are updated in real-time. Sign in for the full experience.
          </p>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4">
              Why Choose XspaceNG?
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <TrustCard icon={ShieldCheck} title="Secure Platform" description="Your data and assets are protected with enterprise-grade security." />
            <TrustCard icon={Zap} title="Fast Processing" description="Sales are processed quickly. Get your Naira in minutes, not hours." />
            <TrustCard icon={Wallet} title="Instant Withdrawals" description="Withdraw your earnings to any Nigerian bank account instantly." />
            <TrustCard icon={Star} title="Best Rates" description="We consistently offer the best rates for gift cards and crypto in Nigeria." />
          </div>
        </div>
      </section>

      {/* Sign In / Sign Up Section */}
      <section ref={authRef} className="py-24 relative" id="auth">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-primary/10 rounded-full blur-[120px]" />
          <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-accent/10 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-card/60 backdrop-blur-xl border border-white/10 p-8 rounded-3xl shadow-2xl">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold font-display mb-2" data-testid="text-auth-title">
                  Get Started Today
                </h2>
                <p className="text-muted-foreground text-sm">
                  Sign in or create an account to start selling and shopping.
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-border/50 hover:bg-muted/50 rounded-xl justify-start px-4 gap-3"
                  data-testid="button-google-auth"
                >
                  <SiGoogle className="w-5 h-5 text-[#4285F4]" />
                  Continue with Google
                </Button>

                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-border/50 hover:bg-muted/50 rounded-xl justify-start px-4 gap-3"
                  data-testid="button-apple-auth"
                >
                  <SiApple className="w-5 h-5" />
                  Continue with Apple
                </Button>

                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-border/50 hover:bg-muted/50 rounded-xl justify-start px-4 gap-3"
                  data-testid="button-email-auth"
                >
                  <Mail className="w-5 h-5 text-muted-foreground" />
                  Continue with Email
                </Button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border/50" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-4 text-xs text-muted-foreground uppercase tracking-wider">or</span>
                </div>
              </div>

              <Button
                onClick={handleLogin}
                size="lg"
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-lg shadow-primary/20 rounded-xl"
                data-testid="button-sign-in-main"
              >
                Sign In / Sign Up
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>

              <p className="text-center text-xs text-muted-foreground mt-6">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold font-display text-gradient mb-3">XspaceNG</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Nigeria's trusted platform for selling gift cards and crypto, and purchasing quality gadgets.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Sell Gift Cards</li>
                <li>Sell Cryptocurrency</li>
                <li>Buy Gadgets</li>
                <li>Wallet & Withdrawals</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>About Us</li>
                <li>Contact</li>
                <li>Careers</li>
                <li>Blog</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
                <li>AML Policy</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/50 pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} XspaceNG. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, gradient, iconColor, testId }: {
  icon: any; title: string; description: string; gradient: string; iconColor: string; testId: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="group"
      data-testid={testId}
    >
      <div className="h-full p-8 rounded-2xl bg-card/60 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-6`}>
          <Icon className={`w-7 h-7 ${iconColor}`} />
        </div>
        <h3 className="text-xl font-bold font-display mb-3">{title}</h3>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}

function StepCard({ number, title, description }: { number: number; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: number * 0.1 }}
      className="text-center"
      data-testid={`card-step-${number}`}
    >
      <div className="w-12 h-12 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-4">
        <span className="text-lg font-bold text-primary">{number}</span>
      </div>
      <h3 className="text-lg font-bold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </motion.div>
  );
}

function RatePreviewCard({ asset, buyRate }: { asset: string; buyRate: string }) {
  return (
    <div className="p-4 rounded-2xl bg-card/60 border border-border/50 text-center hover:border-primary/30 transition-colors" data-testid={`card-rate-${asset}`}>
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
        <span className="text-xs font-bold text-primary">{asset.substring(0, 3)}</span>
      </div>
      <p className="font-bold text-sm">{asset}</p>
      <p className="text-xs text-green-400 mt-1 font-mono">{buyRate}/$</p>
    </div>
  );
}

function TrustCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="p-6 rounded-2xl bg-card/40 border border-border/50 text-center"
    >
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-6 h-6 text-primary" />
      </div>
      <h4 className="font-bold mb-2">{title}</h4>
      <p className="text-sm text-muted-foreground">{description}</p>
    </motion.div>
  );
}
