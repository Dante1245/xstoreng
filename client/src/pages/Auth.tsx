import * as React from "react";
import { useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/ui/TiltCard";
import { motion, useScroll, useTransform } from "framer-motion";
import { 
  ArrowRight, ShieldCheck, Wallet, Smartphone, 
  CreditCard, Zap, TrendingUp, CheckCircle2,
  ChevronDown, Star, Users, Clock, Lock, Mail,
  Sparkles, Globe, ArrowUpRight
} from "lucide-react";
import { SiGoogle, SiApple } from "react-icons/si";
import { useRates } from "@/hooks/use-rates";
import landingBg from "@assets/Screenshot_2026-02-24_135924_1771956156989.png";

export default function AuthPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const authRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const { data: rates } = useRates();
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, -60]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);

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

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden relative">
      <div className="fixed inset-0 z-0">
        <img
          src={landingBg}
          alt=""
          className="w-full h-full object-cover"
          style={{ opacity: 0.08 }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/60 via-white/40 to-white/70" />
      </div>

      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-red-100/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold font-display text-gradient" data-testid="text-logo">XspaceNG</h1>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-gray-500 hover:text-red-600 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm text-gray-500 hover:text-red-600 transition-colors">How It Works</a>
            <a href="#rates" className="text-sm text-gray-500 hover:text-red-600 transition-colors">Rates</a>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={handleLogin} className="hidden sm:inline-flex text-sm text-gray-600 hover:text-red-600" data-testid="button-sign-in-nav">
              Sign In
            </Button>
            <Button onClick={handleLogin} className="bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-md shadow-red-200/50 text-xs sm:text-sm rounded-xl btn-3d" data-testid="button-get-started-nav">
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-[1]">
          <div className="absolute top-[10%] left-[-5%] w-[50%] h-[50%] bg-red-100/40 rounded-full blur-[150px] morph-blob" />
          <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] bg-red-50/40 rounded-full blur-[150px] morph-blob" style={{ animationDelay: '-3s' }} />
          <div className="absolute top-[40%] right-[20%] w-[20%] h-[20%] bg-red-100/30 rounded-full blur-[100px] morph-blob" style={{ animationDelay: '-6s' }} />
          <div className="absolute top-[15%] left-[60%] w-8 h-8 bg-red-200/40 rounded-full float-slow" style={{ animationDelay: '-2s' }} />
          <div className="absolute top-[25%] left-[15%] w-6 h-6 bg-red-200/50 rounded-full float-medium" style={{ animationDelay: '-1s' }} />
          <div className="absolute bottom-[30%] left-[70%] w-10 h-10 bg-red-200/30 rounded-full float-slow" style={{ animationDelay: '-4s' }} />
          <div className="absolute top-[60%] left-[10%] w-4 h-4 bg-red-300/30 rounded-full float-medium" style={{ animationDelay: '-5s' }} />
          <div className="absolute top-[35%] right-[8%] w-5 h-5 bg-red-200/40 rounded-full float-slow" style={{ animationDelay: '-3s' }} />
          <div className="absolute bottom-[15%] left-[30%] w-3 h-3 bg-red-300/40 rounded-full float-medium" />
        </div>

        <motion.div 
          ref={heroRef}
          style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10"
        >
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/90 backdrop-blur-sm border border-red-200 text-red-700 text-sm font-semibold mb-8 shadow-lg shadow-red-100/50"
              >
                <Sparkles className="w-4 h-4" />
                Nigeria's Trusted Exchange Platform
              </motion.div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold font-display leading-tight mb-6 drop-shadow-sm">
                <span className="text-gray-900">Sell Gift Cards &</span>{" "}
                <span className="text-gradient drop-shadow-sm">Crypto</span>
                <br />
                <span className="text-gray-900">Buy Quality</span>{" "}
                <span className="text-gradient drop-shadow-sm">Gadgets</span>
              </h1>
              <p className="text-base sm:text-lg md:text-xl text-gray-700 max-w-2xl mx-auto mb-10 leading-relaxed font-medium bg-white/60 backdrop-blur-sm rounded-2xl py-3 px-6">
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
                className="h-12 sm:h-14 md:h-16 px-6 sm:px-8 md:px-10 text-base sm:text-lg font-bold bg-gradient-to-r from-red-600 to-red-700 text-white hover:from-red-700 hover:to-red-800 shadow-2xl shadow-red-300/60 rounded-2xl btn-3d shine-effect border-2 border-red-400/30 transform hover:scale-105 transition-all duration-300"
                data-testid="button-get-started-hero"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-6 h-6" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={scrollToAuth}
                className="h-12 sm:h-14 md:h-16 px-6 sm:px-8 md:px-10 text-base sm:text-lg font-bold bg-white/90 backdrop-blur-sm border-2 border-gray-300 text-gray-800 hover:bg-white hover:border-red-300 rounded-2xl btn-3d shadow-xl shadow-gray-200/50 transform hover:scale-105 transition-all duration-300"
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
              className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 md:gap-6"
            >
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border border-red-100/50">
                <Users className="w-4 h-4 text-red-600" />
                <span className="text-sm font-semibold text-gray-700">10,000+ Users</span>
              </div>
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border border-red-100/50">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-semibold text-gray-700">4.9/5 Rating</span>
              </div>
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border border-red-100/50">
                <Lock className="w-4 h-4 text-green-600" />
                <span className="text-sm font-semibold text-gray-700">Bank-Level Security</span>
              </div>
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border border-red-100/50">
                <Clock className="w-4 h-4 text-red-500" />
                <span className="text-sm font-semibold text-gray-700">Fast Payouts</span>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-16 flex justify-center gap-4 sm:gap-6"
          >
            <TiltCard className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 shadow-2xl shadow-red-300/50 float-3d flex items-center justify-center shine-effect border border-red-400/30" tiltAmount={20} glareEnabled={false} style={{ animationDelay: '0s' }}>
              <CreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-white drop-shadow-sm" />
            </TiltCard>
            <TiltCard className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-yellow-500 shadow-2xl shadow-orange-300/50 float-3d flex items-center justify-center shine-effect border border-orange-400/30" tiltAmount={20} glareEnabled={false} style={{ animationDelay: '1s' }}>
              <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-white drop-shadow-sm" />
            </TiltCard>
            <TiltCard className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 shadow-2xl shadow-red-300/50 float-3d flex items-center justify-center shine-effect border border-red-500/30" tiltAmount={20} glareEnabled={false} style={{ animationDelay: '2s' }}>
              <Smartphone className="w-6 h-6 sm:w-8 sm:h-8 text-white drop-shadow-sm" />
            </TiltCard>
          </motion.div>
        </motion.div>
      </section>

      <section id="features" className="py-12 sm:py-16 md:py-24 relative z-[1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900" data-testid="text-features-title">
                Everything You Need, One Platform
              </h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Whether you're selling gift cards, converting crypto, or shopping for gadgets — we've got you covered.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={CreditCard}
              title="Sell Gift Cards"
              description="Sell your iTunes, Amazon, Steam, Google Play and other gift cards at the best Naira rates. Get paid instantly to your wallet."
              gradient="from-red-100 to-red-50"
              iconColor="text-red-500"
              iconBg="from-red-500 to-red-600"
              testId="card-feature-giftcard"
              delay={0}
            />
            <FeatureCard
              icon={TrendingUp}
              title="Sell Cryptocurrency"
              description="Convert your Bitcoin, Ethereum, USDT and other crypto to Naira. Competitive rates updated in real-time."
              gradient="from-orange-100 to-yellow-100"
              iconColor="text-orange-500"
              iconBg="from-orange-400 to-yellow-500"
              testId="card-feature-crypto"
              delay={0.1}
            />
            <FeatureCard
              icon={Smartphone}
              title="Buy Quality Gadgets"
              description="Shop for iPhones, MacBooks, Samsung devices and more. All gadgets verified and priced competitively in Naira."
              gradient="from-red-50 to-orange-50"
              iconColor="text-red-600"
              iconBg="from-red-600 to-red-800"
              testId="card-feature-gadgets"
              delay={0.2}
            />
          </div>
        </div>
      </section>

      <section id="how-it-works" className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-white/70 to-white/50 backdrop-blur-[2px] relative overflow-hidden z-[1]">
        <div className="absolute top-0 right-0 w-72 h-72 bg-red-50/50 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-red-50/50 rounded-full blur-[120px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900" data-testid="text-how-it-works-title">
                How It Works
              </h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                Get started in minutes. It's simple, fast, and secure.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-8 relative">
            <div className="hidden md:block absolute top-7 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-red-200 via-red-300 to-red-200 opacity-50" />
            <StepCard number={1} title="Create Account" description="Sign up with Google, Apple, or your email. It takes less than a minute." icon={Users} />
            <StepCard number={2} title="Choose Action" description="Select whether you want to sell gift cards, sell crypto, or shop for gadgets." icon={ArrowUpRight} />
            <StepCard number={3} title="Submit & Verify" description="Upload your gift card or crypto details. Our team verifies within minutes." icon={ShieldCheck} />
            <StepCard number={4} title="Get Paid" description="Receive Naira directly to your wallet. Withdraw to your bank anytime." icon={Wallet} />
          </div>
        </div>
      </section>

      <section id="rates" className="py-12 sm:py-16 md:py-24 relative z-[1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900">
                Best Rates, Always
              </h2>
              <p className="text-gray-500 text-lg max-w-2xl mx-auto">
                We offer some of the most competitive rates for gift cards and cryptocurrency in Nigeria.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {rates && rates.length > 0 ? (
              rates.slice(0, 8).map((rate, i) => (
                <RatePreviewCard key={rate.id} asset={rate.assetName} buyRate={`₦${Number(rate.buyRate).toLocaleString()}`} delay={i * 0.05} />
              ))
            ) : (
              <>
                <RatePreviewCard asset="Bitcoin" buyRate="Best rates" delay={0} />
                <RatePreviewCard asset="Ethereum" buyRate="Best rates" delay={0.05} />
                <RatePreviewCard asset="iTunes" buyRate="Best rates" delay={0.1} />
                <RatePreviewCard asset="Amazon" buyRate="Best rates" delay={0.15} />
              </>
            )}
          </div>

          <p className="text-center text-sm text-gray-400 mt-8">
            Rates are updated in real-time. Sign in for the full experience.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 md:py-24 bg-gradient-to-b from-white/70 to-white/50 backdrop-blur-[2px] relative z-[1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl sm:text-4xl font-bold font-display mb-4 text-gray-900">
                Why Choose XspaceNG?
              </h2>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <TrustCard icon={ShieldCheck} title="Secure Platform" description="Your data and assets are protected with enterprise-grade security." delay={0} />
            <TrustCard icon={Zap} title="Fast Processing" description="Sales are processed quickly. Get your Naira in minutes, not hours." delay={0.1} />
            <TrustCard icon={Wallet} title="Instant Withdrawals" description="Withdraw your earnings to any Nigerian bank account instantly." delay={0.2} />
            <TrustCard icon={Star} title="Best Rates" description="We consistently offer the best rates for gift cards and crypto in Nigeria." delay={0.3} />
          </div>
        </div>
      </section>

      <section ref={authRef} className="py-12 sm:py-16 md:py-24 relative z-[1]" id="auth">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-red-100/50 rounded-full blur-[120px] morph-blob" />
          <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-red-50/50 rounded-full blur-[120px] morph-blob" style={{ animationDelay: '-4s' }} />
        </div>

        <div className="max-w-md mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <TiltCard className="rounded-3xl" tiltAmount={6} scale={1.01}>
              <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-2xl shadow-red-200/30 depth-shadow">
                <div className="text-center mb-8">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-200/40">
                    <Globe className="w-7 h-7 text-white" />
                  </div>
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
                    className="w-full h-12 text-base border-gray-200 hover:bg-red-50 hover:border-red-200 rounded-xl justify-start px-4 gap-3 text-gray-700 btn-3d"
                    data-testid="button-google-auth"
                  >
                    <SiGoogle className="w-5 h-5 text-[#4285F4]" />
                    Continue with Google
                  </Button>

                  <Button
                    onClick={handleLogin}
                    variant="outline"
                    size="lg"
                    className="w-full h-12 text-base border-gray-200 hover:bg-red-50 hover:border-red-200 rounded-xl justify-start px-4 gap-3 text-gray-700 btn-3d"
                    data-testid="button-apple-auth"
                  >
                    <SiApple className="w-5 h-5" />
                    Continue with Apple
                  </Button>

                  <Button
                    onClick={handleLogin}
                    variant="outline"
                    size="lg"
                    className="w-full h-12 text-base border-gray-200 hover:bg-red-50 hover:border-red-200 rounded-xl justify-start px-4 gap-3 text-gray-700 btn-3d"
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
                  className="w-full h-14 text-lg font-bold bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-xl shadow-red-200/50 rounded-xl btn-3d shine-effect"
                  data-testid="button-sign-in-main"
                >
                  Sign In / Sign Up
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>

                <p className="text-center text-xs text-gray-400 mt-6">
                  By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </section>

      <footer className="py-12 border-t border-red-100/50 bg-white/70 backdrop-blur-sm relative z-[1]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 mb-8">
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

function FeatureCard({ icon: Icon, title, description, gradient, iconColor, iconBg, testId, delay }: {
  icon: any; title: string; description: string; gradient: string; iconColor: string; iconBg: string; testId: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      data-testid={testId}
    >
      <TiltCard className="h-full rounded-2xl" tiltAmount={8} scale={1.03}>
        <div className="h-full p-5 sm:p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-xl transition-shadow duration-300 depth-shadow">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${iconBg} flex items-center justify-center mb-6 shadow-lg shine-effect`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-xl font-bold font-display mb-3 text-gray-900">{title}</h3>
          <p className="text-gray-500 leading-relaxed">{description}</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}

function StepCard({ number, title, description, icon: Icon }: { number: number; title: string; description: string; icon: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: number * 0.12 }}
      className="text-center relative z-10"
      data-testid={`card-step-${number}`}
    >
      <TiltCard className="inline-block rounded-xl sm:rounded-2xl mb-3 sm:mb-4" tiltAmount={15} glareEnabled={false}>
        <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-red-500 to-red-600 text-white flex items-center justify-center shadow-lg shadow-red-200/40 shine-effect">
          <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
        </div>
      </TiltCard>
      <div className="text-xs font-bold text-red-500 mb-1 sm:mb-2">Step {number}</div>
      <h3 className="text-sm sm:text-lg font-bold mb-1 sm:mb-2 text-gray-800">{title}</h3>
      <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">{description}</p>
    </motion.div>
  );
}

function RatePreviewCard({ asset, buyRate, delay }: { asset: string; buyRate: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay }}
    >
      <TiltCard className="rounded-2xl" tiltAmount={12}>
        <div className="p-4 rounded-2xl bg-white border border-gray-100 text-center shadow-sm hover:shadow-lg transition-shadow duration-300 depth-shadow" data-testid={`card-rate-${asset}`}>
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-3">
            <span className="text-xs font-bold text-red-600">{asset.substring(0, 3)}</span>
          </div>
          <p className="font-bold text-sm text-gray-800">{asset}</p>
          <p className="text-xs text-green-600 mt-1 font-mono font-semibold">{buyRate}/$</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}

function TrustCard({ icon: Icon, title, description, delay }: { icon: any; title: string; description: string; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
    >
      <TiltCard className="rounded-2xl" tiltAmount={8}>
        <div className="p-6 rounded-2xl bg-white border border-gray-100 text-center shadow-sm depth-shadow">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mx-auto mb-4">
            <Icon className="w-6 h-6 text-red-500" />
          </div>
          <h4 className="font-bold mb-2 text-gray-800">{title}</h4>
          <p className="text-sm text-gray-500">{description}</p>
        </div>
      </TiltCard>
    </motion.div>
  );
}
