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

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-gray-50">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-cyan-400 shadow-lg shadow-blue-200/50 spinner-3d flex items-center justify-center">
        <span className="text-white font-bold text-lg font-display">X</span>
      </div>
      <p className="text-sm text-gray-400 mt-4 font-medium">Loading...</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold font-display text-gradient" data-testid="text-logo">XspaceNG</h1>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">How It Works</a>
            <a href="#rates" className="text-sm text-gray-500 hover:text-gray-900 transition-colors">Rates</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleLogin} className="text-sm text-gray-600" data-testid="button-sign-in-nav">
              Sign In
            </Button>
            <Button onClick={handleLogin} className="bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-md shadow-blue-200/50 text-sm rounded-xl" data-testid="button-get-started-nav">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[10%] left-[-5%] w-[50%] h-[50%] bg-blue-100/60 rounded-full blur-[150px]" />
          <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] bg-cyan-100/60 rounded-full blur-[150px]" />
          <div className="absolute top-[40%] right-[20%] w-[20%] h-[20%] bg-indigo-100/40 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-medium mb-8 shadow-sm">
                <Zap className="w-4 h-4" />
                Nigeria's Trusted Platform
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold font-display leading-tight mb-6 text-gray-900">
                Sell Gift Cards &{" "}
                <span className="text-gradient">Crypto</span>
                <br />
                Buy Quality{" "}
                <span className="text-gradient">Gadgets</span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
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
                className="h-14 px-8 text-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-xl shadow-blue-200/50 rounded-xl"
                data-testid="button-get-started-hero"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={scrollToAuth}
                className="h-14 px-8 text-lg border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl"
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
              className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" />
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
                <Clock className="w-4 h-4 text-cyan-500" />
                <span>Fast Payouts</span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 flex justify-center gap-6"
          >
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-xl shadow-purple-200/40 float-3d flex items-center justify-center" style={{ animationDelay: '0s' }}>
              <CreditCard className="w-8 h-8 text-white" />
            </div>
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-yellow-500 shadow-xl shadow-orange-200/40 float-3d flex items-center justify-center" style={{ animationDelay: '1s' }}>
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-xl shadow-blue-200/40 float-3d flex items-center justify-center" style={{ animationDelay: '2s' }}>
              <Smartphone className="w-8 h-8 text-white" />
            </div>
          </motion.div>
        </div>
      </section>

      <section id="features" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900" data-testid="text-features-title">
              Everything You Need, One Platform
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              Whether you're selling gift cards, converting crypto, or shopping for gadgets — we've got you covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={CreditCard}
              title="Sell Gift Cards"
              description="Sell your iTunes, Amazon, Steam, Google Play and other gift cards at the best Naira rates. Get paid instantly to your wallet."
              gradient="from-purple-100 to-pink-100"
              iconColor="text-purple-500"
              iconBg="from-purple-500 to-pink-500"
              testId="card-feature-giftcard"
            />
            <FeatureCard
              icon={TrendingUp}
              title="Sell Cryptocurrency"
              description="Convert your Bitcoin, Ethereum, USDT and other crypto to Naira. Competitive rates updated in real-time."
              gradient="from-orange-100 to-yellow-100"
              iconColor="text-orange-500"
              iconBg="from-orange-400 to-yellow-500"
              testId="card-feature-crypto"
            />
            <FeatureCard
              icon={Smartphone}
              title="Buy Quality Gadgets"
              description="Shop for iPhones, MacBooks, Samsung devices and more. All gadgets verified and priced competitively in Naira."
              gradient="from-blue-100 to-cyan-100"
              iconColor="text-blue-500"
              iconBg="from-blue-500 to-cyan-500"
              testId="card-feature-gadgets"
            />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900" data-testid="text-how-it-works-title">
              How It Works
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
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

      <section id="rates" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900">
              Best Rates, Always
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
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

          <p className="text-center text-sm text-gray-400 mt-8">
            Rates are updated in real-time. Sign in for the full experience.
          </p>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900">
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

      <section ref={authRef} className="py-24 relative" id="auth">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-blue-100/50 rounded-full blur-[120px]" />
          <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-cyan-100/50 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-md mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-2xl shadow-gray-200/50 card-3d">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold font-display mb-2 text-gray-900" data-testid="text-auth-title">
                  Get Started Today
                </h2>
                <p className="text-gray-500 text-sm">
                  Sign in or create an account to start selling and shopping.
                </p>
              </div>

              <div className="space-y-3 mb-6">
                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-gray-200 hover:bg-gray-50 rounded-xl justify-start px-4 gap-3 text-gray-700"
                  data-testid="button-google-auth"
                >
                  <SiGoogle className="w-5 h-5 text-[#4285F4]" />
                  Continue with Google
                </Button>

                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-gray-200 hover:bg-gray-50 rounded-xl justify-start px-4 gap-3 text-gray-700"
                  data-testid="button-apple-auth"
                >
                  <SiApple className="w-5 h-5" />
                  Continue with Apple
                </Button>

                <Button
                  onClick={handleLogin}
                  variant="outline"
                  size="lg"
                  className="w-full h-12 text-base border-gray-200 hover:bg-gray-50 rounded-xl justify-start px-4 gap-3 text-gray-700"
                  data-testid="button-email-auth"
                >
                  <Mail className="w-5 h-5 text-gray-400" />
                  Continue with Email
                </Button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-100" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-4 text-xs text-gray-400 uppercase tracking-wider">or</span>
                </div>
              </div>

              <Button
                onClick={handleLogin}
                size="lg"
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 shadow-xl shadow-blue-200/50 rounded-xl"
                data-testid="button-sign-in-main"
              >
                Sign In / Sign Up
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>

              <p className="text-center text-xs text-gray-400 mt-6">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold font-display text-gradient mb-3">XspaceNG</h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                Nigeria's trusted platform for selling gift cards and crypto, and purchasing quality gadgets.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-gray-800">Services</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>Sell Gift Cards</li>
                <li>Sell Cryptocurrency</li>
                <li>Buy Gadgets</li>
                <li>Wallet & Withdrawals</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-gray-800">Company</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>About Us</li>
                <li>Contact</li>
                <li>Careers</li>
                <li>Blog</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-3 text-gray-800">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>Terms of Service</li>
                <li>Privacy Policy</li>
                <li>AML Policy</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 pt-8 text-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} XspaceNG. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, gradient, iconColor, iconBg, testId }: {
  icon: any; title: string; description: string; gradient: string; iconColor: string; iconBg: string; testId: string;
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
      <div className="h-full p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-300 card-3d">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${iconBg} flex items-center justify-center mb-6 shadow-lg`}>
          <Icon className="w-7 h-7 text-white" />
        </div>
        <h3 className="text-xl font-bold font-display mb-3 text-gray-900">{title}</h3>
        <p className="text-gray-500 leading-relaxed">{description}</p>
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
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-200/40 float-3d" style={{ animationDelay: `${number * 0.5}s` }}>
        <span className="text-lg font-bold">{number}</span>
      </div>
      <h3 className="text-lg font-bold mb-2 text-gray-800">{title}</h3>
      <p className="text-sm text-gray-500">{description}</p>
    </motion.div>
  );
}

function RatePreviewCard({ asset, buyRate }: { asset: string; buyRate: string }) {
  return (
    <div className="p-4 rounded-2xl bg-white border border-gray-100 text-center shadow-sm hover:shadow-lg hover:border-blue-100 transition-all duration-300 card-3d" data-testid={`card-rate-${asset}`}>
      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-3">
        <span className="text-xs font-bold text-blue-600">{asset.substring(0, 3)}</span>
      </div>
      <p className="font-bold text-sm text-gray-800">{asset}</p>
      <p className="text-xs text-green-600 mt-1 font-mono font-semibold">{buyRate}/$</p>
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
      className="p-6 rounded-2xl bg-white border border-gray-100 text-center shadow-sm card-lift"
    >
      <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mx-auto mb-4">
        <Icon className="w-6 h-6 text-blue-500" />
      </div>
      <h4 className="font-bold mb-2 text-gray-800">{title}</h4>
      <p className="text-sm text-gray-500">{description}</p>
    </motion.div>
  );
}
