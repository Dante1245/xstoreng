import * as React from "react";
import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TiltCard } from "@/components/ui/TiltCard";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Lock, Mail, Globe, Eye, EyeOff, ArrowLeft, AlertCircle } from "lucide-react";
import { SiGoogle, SiApple } from "react-icons/si";

export default function LoginPage() {
  const { isAuthenticated, isLoading, login, register, isLoggingIn, isRegistering } = useAuth();
  const [, setLocation] = useLocation();

  const [authMethod, setAuthMethod] = useState<"choose" | "email">("choose");
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, setLocation]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (error) {
      const errorMessages: Record<string, string> = {
        google_not_configured: "Google sign-in is not configured yet. Please use email to sign in.",
        apple_not_configured: "Apple sign-in is not configured yet. Please use email to sign in.",
        google_failed: "Google sign-in failed. Please try again or use email.",
        apple_failed: "Apple sign-in failed. Please try again or use email.",
        invalid_state: "Authentication session expired. Please try again.",
        session_failed: "Failed to create session. Please try again.",
        google_token_failed: "Failed to authenticate with Google. Please try again.",
        google_userinfo_failed: "Failed to get your Google profile. Please try again.",
        google_no_email: "Could not get email from Google. Please try another method.",
        apple_no_email: "Could not get email from Apple. Please try another method.",
        apple_token_failed: "Failed to authenticate with Apple. Please try again.",
      };
      setFormError(errorMessages[error] || "Authentication failed. Please try again.");
      window.history.replaceState({}, "", "/login");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    try {
      if (isLoginMode) {
        await login({ email, password });
      } else {
        await register({ email, password, firstName: firstName || undefined, lastName: lastName || undefined });
      }
    } catch (err: any) {
      setFormError(err.message || "Something went wrong");
    }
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
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-red-50/30 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ contain: 'layout paint' }}>
        <div className="absolute top-[20%] left-[10%] w-[30%] h-[30%] bg-red-100/50 rounded-full blur-[80px] morph-blob" style={{ willChange: 'transform' }} />
        <div className="absolute bottom-[20%] right-[10%] w-[30%] h-[30%] bg-red-50/50 rounded-full blur-[80px] morph-blob" style={{ animationDelay: '-4s', willChange: 'transform' }} />
        <div className="absolute top-[50%] left-[60%] w-[20%] h-[20%] bg-red-100/30 rounded-full blur-[60px] morph-blob" style={{ animationDelay: '-6s', willChange: 'transform' }} />
      </div>

      <div className="w-full max-w-md mx-auto px-4 sm:px-6 relative z-10 py-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <Link href="/">
            <Button variant="ghost" className="text-gray-500 hover:text-red-600 -ml-2" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <TiltCard className="rounded-3xl" tiltAmount={6} scale={1.01}>
            <div className="bg-white border border-gray-100 p-8 rounded-3xl shadow-2xl shadow-red-200/30 depth-shadow">
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-red-200/40">
                  <Globe className="w-7 h-7 text-white" />
                </div>
                <h2 className="text-2xl font-bold font-display mb-2 text-gray-900" data-testid="text-auth-title">
                  {authMethod === "choose" 
                    ? (isLoginMode ? "Welcome Back" : "Create Account")
                    : (isLoginMode ? "Sign In with Email" : "Sign Up with Email")
                  }
                </h2>
                <p className="text-gray-500 text-sm">
                  {isLoginMode ? "Sign in to your account to continue." : "Sign up to start selling and shopping."}
                </p>
              </div>

              {formError && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600 mb-6 flex items-start gap-2" data-testid="text-auth-error">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {authMethod === "choose" ? (
                  <motion.div
                    key="choose"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-3"
                  >
                    <a href="/api/auth/google" data-testid="button-google-auth">
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="w-full h-14 text-base font-semibold border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-3"
                      >
                        <SiGoogle className="w-5 h-5 text-[#4285F4]" />
                        Continue with Google
                      </Button>
                    </a>

                    <a href="/api/auth/apple" data-testid="button-apple-auth">
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="w-full h-14 text-base font-semibold border-2 border-gray-200 hover:border-gray-900 hover:bg-gray-900 hover:text-white rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-3 mt-3"
                      >
                        <SiApple className="w-5 h-5" />
                        Continue with Apple
                      </Button>
                    </a>

                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="bg-white px-4 text-gray-400 font-medium">or</span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      onClick={() => setAuthMethod("email")}
                      className="w-full h-14 text-base font-semibold border-2 border-gray-200 hover:border-red-300 hover:bg-red-50 rounded-xl shadow-sm transition-all duration-200 flex items-center justify-center gap-3"
                      data-testid="button-email-auth"
                    >
                      <Mail className="w-5 h-5 text-red-500" />
                      Continue with Email
                    </Button>
                  </motion.div>
                ) : (
                  <motion.div
                    key="email"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <button
                      type="button"
                      onClick={() => { setAuthMethod("choose"); setFormError(""); }}
                      className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors mb-4"
                      data-testid="button-back-to-options"
                    >
                      <ArrowLeft className="w-3 h-3" />
                      All sign-in options
                    </button>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      {!isLoginMode && (
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label htmlFor="firstName" className="text-sm text-gray-600">First Name</Label>
                            <Input
                              id="firstName"
                              type="text"
                              placeholder="John"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="mt-1 rounded-xl border-gray-200 focus:border-red-300 focus:ring-red-200"
                              data-testid="input-first-name"
                            />
                          </div>
                          <div>
                            <Label htmlFor="lastName" className="text-sm text-gray-600">Last Name</Label>
                            <Input
                              id="lastName"
                              type="text"
                              placeholder="Doe"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="mt-1 rounded-xl border-gray-200 focus:border-red-300 focus:ring-red-200"
                              data-testid="input-last-name"
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <Label htmlFor="email" className="text-sm text-gray-600">Email Address</Label>
                        <div className="relative mt-1">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="pl-10 rounded-xl border-gray-200 focus:border-red-300 focus:ring-red-200"
                            data-testid="input-email"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="password" className="text-sm text-gray-600">Password</Label>
                        <div className="relative mt-1">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder={isLoginMode ? "Enter your password" : "At least 6 characters"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={isLoginMode ? 1 : 6}
                            className="pl-10 pr-10 rounded-xl border-gray-200 focus:border-red-300 focus:ring-red-200"
                            data-testid="input-password"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            data-testid="button-toggle-password"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        disabled={isLoggingIn || isRegistering}
                        className="w-full h-14 text-lg font-bold bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-xl shadow-red-200/50 rounded-xl btn-3d shine-effect disabled:opacity-50"
                        data-testid="button-auth-submit"
                      >
                        {isLoggingIn || isRegistering ? (
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            {isLoginMode ? "Signing in..." : "Creating account..."}
                          </div>
                        ) : (
                          <>
                            {isLoginMode ? "Sign In" : "Create Account"}
                            <ArrowRight className="ml-2 w-5 h-5" />
                          </>
                        )}
                      </Button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-6 text-center">
                <button
                  onClick={() => { setIsLoginMode(!isLoginMode); setFormError(""); }}
                  className="text-sm text-gray-500 hover:text-red-600 transition-colors"
                  data-testid="button-toggle-auth-mode"
                >
                  {isLoginMode ? "Don't have an account? " : "Already have an account? "}
                  <span className="font-semibold text-red-600">{isLoginMode ? "Sign Up" : "Sign In"}</span>
                </button>
              </div>

              <p className="text-center text-xs text-gray-400 mt-6">
                By continuing, you agree to our Terms of Service and Privacy Policy.
              </p>
            </div>
          </TiltCard>
        </motion.div>
      </div>
    </div>
  );
}
