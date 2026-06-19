"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Zap, Mail, Lock, User, Eye, EyeOff, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";

const benefits = [
  "Unlimited resume analyses",
  "Full 6-dimension scoring report",
  "Keyword optimization insights",
  "ATS compatibility check",
  "Prioritized action items",
  "History of all your analyses",
];

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const passwordStrength = password.length >= 8 ? (
    /[A-Z]/.test(password) && /[0-9]/.test(password) ? "strong" : "medium"
  ) : password.length > 0 ? "weak" : "none";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !email || !password) return toast.error("Please fill in all fields");
    if (password.length < 8) return toast.error("Password must be at least 8 characters");

    setLoading(true);
    try {
      await register(name, email, password);
      toast.success("Account created! Welcome to ResumeAI 🎉");
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Registration failed";
      if (msg.includes("already exists") || msg.includes("conflict")) {
        toast.error("An account with this email already exists");
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch {
      toast.error("Google sign in failed");
      setGoogleLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex relative overflow-hidden">
      <div className="noise-overlay opacity-[0.02]" />

      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden gradient-bg-animated border-r border-r-border/40">
        <div className="absolute inset-0 bg-grid-pattern opacity-15" style={{ backgroundSize: "40px 40px" }} />
        <div className="orb orb-cyan w-[500px] h-[400px] top-[-50px] left-[-50px]" />
        <div className="orb orb-purple w-[350px] h-[350px] bottom-[10%] right-[-100px]" />

        {/* Floating Shapes */}
        <div className="absolute top-[25%] right-[15%] w-16 h-16 rounded-full border border-primary/20 float-slow pointer-events-none opacity-40" />
        <div className="absolute bottom-[20%] left-[10%] w-24 h-24 rounded-3xl border border-accent/20 spin-slow pointer-events-none opacity-30" />

        <div className="relative z-10">
          <Link href="/" className="flex items-center gap-2 w-fit group">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Zap className="w-4 h-4 text-primary animate-pulse" />
            </div>
            <span className="font-bold text-lg tracking-tight">Resume<span className="gradient-text">AI</span></span>
          </Link>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h1 className="text-5xl font-bold mb-4 leading-tight tracking-tight">
              Start for free,<br />
              <span className="gradient-text text-shimmer">stand out</span> fast.
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-sm">
              Join thousands of job seekers who optimized their resumes with AI.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 max-w-sm">
            {benefits.map((benefit, i) => (
              <div 
                key={benefit} 
                className="flex items-center gap-3 glass rounded-xl px-4 py-3 border border-border/80 card-hover shadow-sm"
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-400/10 border border-emerald-400/20 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-sm font-medium text-foreground/80">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-muted-foreground">© {new Date().getFullYear()} ResumeAI · All rights reserved</p>
      </div>

      {/* Right panel — form */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center px-6 py-12 relative overflow-y-auto">
        {/* Decorative background orbs for form panel on mobile */}
        <div className="orb orb-blue w-[300px] h-[300px] top-[10%] right-[-50px] opacity-20 block lg:hidden" />
        <div className="orb orb-purple w-[250px] h-[250px] bottom-[10%] left-[-50px] opacity-20 block lg:hidden" />

        <Link href="/" className="absolute top-6 left-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-all hover:-translate-x-0.5">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 80, damping: 15 }}
          className="w-full max-w-md glass rounded-2xl p-6 sm:p-8 border border-border/80 shadow-2xl relative z-10"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center shadow-inner">
              <Zap className="w-4 h-4 text-primary animate-pulse" />
            </div>
            <span className="font-bold text-lg tracking-tight">Resume<span className="gradient-text">AI</span></span>
          </div>

          <h2 className="text-3xl font-bold mb-2 tracking-tight">Create your account</h2>
          <p className="text-muted-foreground mb-8 text-sm sm:text-base">Free forever · No credit card required</p>

          {/* Google button */}
          <button
            onClick={handleGoogle}
            disabled={googleLoading}
            className="w-full btn-secondary flex items-center justify-center gap-3 mb-6 card-hover shadow-sm font-semibold hover:border-primary/40"
          >
            {googleLoading ? (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
            )}
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 mb-6 relative">
            <div className="gradient-line flex-1" />
            <span className="text-xs text-muted-foreground uppercase font-mono font-semibold tracking-wider">or email</span>
            <div className="gradient-line flex-1" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground/80">Full name</label>
              <div className="relative flex items-center">
                <div className="absolute left-3 top-0 bottom-0 flex items-center pointer-events-none text-muted-foreground">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  className="input-field input-field-glow !pl-10"
                  autoComplete="name"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground/80">Email</label>
              <div className="relative flex items-center">
                <div className="absolute left-3 top-0 bottom-0 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="input-field input-field-glow !pl-10"
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground/80">Password</label>
              <div className="relative flex items-center">
                <div className="absolute left-3 top-0 bottom-0 flex items-center pointer-events-none text-muted-foreground">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="input-field input-field-glow !pl-10 !pr-10"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-0 bottom-0 flex items-center text-muted-foreground hover:text-foreground transition-all"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength */}
              {passwordStrength !== "none" && (
                <div className="flex gap-1 mt-1.5">
                  {["weak", "medium", "strong"].map((level) => {
                    const isActive =
                      (level === "weak") ||
                      (level === "medium" && (passwordStrength === "medium" || passwordStrength === "strong")) ||
                      (level === "strong" && passwordStrength === "strong");
                    const colors: Record<string, string> = {
                      weak: "bg-red-400",
                      medium: "bg-yellow-400",
                      strong: "bg-emerald-400",
                    };
                    return (
                      <div
                        key={level}
                        className={`flex-1 h-1 rounded-full transition-colors ${isActive ? colors[passwordStrength] : "bg-border"}`}
                      />
                    );
                  })}
                  <span className="text-xs text-muted-foreground capitalize ml-2 font-semibold">{passwordStrength}</span>
                </div>
              )}
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              By creating an account, you agree to our{" "}
              <a href="#" className="text-primary hover:underline font-medium">Terms of Service</a> and{" "}
              <a href="#" className="text-primary hover:underline font-medium">Privacy Policy</a>.
            </p>

            <button type="submit" disabled={loading} className="btn-primary btn-shine pulse-glow w-full mt-4 font-bold shadow-lg shadow-primary/10">
              {loading ? <><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Creating account…</> : "Create free account"}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6 font-medium">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:underline font-bold transition-colors">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
