"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/components/Navbar";
import {
  Zap,
  FileText,
  Target,
  TrendingUp,
  Shield,
  Brain,
  ArrowRight,
  CheckCircle2,
  Star,
  ChevronRight,
  Sparkles,
  BarChart3,
  Lock,
  Cpu,
  Globe,
  Quote,
} from "lucide-react";
import { useRef } from "react";

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 35 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 70,
      damping: 14,
    },
  },
};

const features = [
  {
    icon: Brain,
    title: "Recruiter-Grade AI",
    description:
      "Our state-of-the-art model evaluates your resume like an industry-expert recruiter — analyzing every line, every nuance.",
    gradient: "from-blue-500/20 to-cyan-500/20",
    border: "border-blue-500/20 hover:border-blue-500/40",
    icon_color: "text-blue-400",
    accent: "bg-blue-500/50",
  },
  {
    icon: Target,
    title: "ATS Deep Scan",
    description:
      "See exactly how applicant tracking systems parse your resume and what's filtering you out.",
    gradient: "from-violet-500/20 to-purple-500/20",
    border: "border-violet-500/20 hover:border-violet-500/40",
    icon_color: "text-violet-400",
    accent: "bg-violet-500/50",
  },
  {
    icon: TrendingUp,
    title: "Impact Rewriting",
    description:
      "Transform weak task descriptions into powerful achievement statements with quantified results.",
    gradient: "from-emerald-500/20 to-teal-500/20",
    border: "border-emerald-500/20 hover:border-emerald-500/40",
    icon_color: "text-emerald-400",
    accent: "bg-emerald-500/50",
  },
  {
    icon: Shield,
    title: "Keyword Intelligence",
    description:
      "Pinpoint missing industry keywords that recruiters and ATS systems are actively scanning for.",
    gradient: "from-orange-500/20 to-amber-500/20",
    border: "border-orange-500/20 hover:border-orange-500/40",
    icon_color: "text-orange-400",
    accent: "bg-orange-500/50",
  },
  {
    icon: BarChart3,
    title: "6-Dimension Scoring",
    description:
      "Detailed scoring across ATS, Content, Formatting, Impact, Keywords, and Skills with tips for each.",
    gradient: "from-pink-500/20 to-rose-500/20",
    border: "border-pink-500/20 hover:border-pink-500/40",
    icon_color: "text-pink-400",
    accent: "bg-pink-500/50",
  },
  {
    icon: Zap,
    title: "Results in 30 Seconds",
    description:
      "No queues, no waiting. Upload your PDF and get your full analysis instantly.",
    gradient: "from-yellow-500/20 to-orange-500/20",
    border: "border-yellow-500/20 hover:border-yellow-500/40",
    icon_color: "text-yellow-400",
    accent: "bg-yellow-500/50",
  },
];

const steps = [
  {
    step: "01",
    icon: FileText,
    title: "Upload your resume",
    desc: "Drag & drop your PDF. We support all standard resume formats up to 5MB.",
  },
  {
    step: "02",
    icon: Brain,
    title: "Instant AI scanning",
    desc: "Our AI analyzes every word, bullet point, and section like an expert recruiter would.",
  },
  {
    step: "03",
    icon: Target,
    title: "Get your roadmap",
    desc: "Receive a detailed scorecard with prioritized action items ranked by impact.",
  },
];

const stats = [
  { value: "94%", label: "score improvement rate", sub: "on first analysis", accent: "bg-blue-500/40" },
  { value: "3×", label: "more interview callbacks", sub: "after optimization", accent: "bg-violet-500/40" },
  { value: "30s", label: "to full analysis", sub: "no queue, no wait", accent: "bg-emerald-500/40" },
  { value: "6", label: "scoring dimensions", sub: "comprehensive coverage", accent: "bg-pink-500/40" },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Senior SWE @ Meta",
    stars: 5,
    avatar:
      "https://images.unsplash.com/photo-1494790108755-2616b612b47c?w=48&h=48&fit=crop&auto=format",
    quote:
      "Spotted keywords I never would have caught. Got 3 callbacks in a week after implementing the changes.",
  },
  {
    name: "Marcus Johnson",
    role: "Product Manager @ Stripe",
    stars: 5,
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=48&h=48&fit=crop&auto=format",
    quote:
      "Went from 12% to 87% ATS compatibility in a single revision. The score breakdown is incredibly actionable.",
  },
  {
    name: "Priya Patel",
    role: "Data Scientist @ Databricks",
    stars: 5,
    avatar:
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=48&h=48&fit=crop&auto=format",
    quote:
      "The impact statement suggestions transformed my bullets from task lists into achievement stories.",
  },
];

const trustedBy = [
  "Google",
  "Microsoft",
  "Stripe",
  "Airbnb",
  "Notion",
  "Figma",
];

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* ── Hero ──────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center pt-16 overflow-hidden gradient-bg-animated"
      >
        <div className="noise-overlay" />
        
        {/* Background layers */}
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="orb orb-blue w-[600px] h-[600px] top-[-100px] left-1/2 -translate-x-1/2" />
        <div className="orb orb-cyan w-[450px] h-[450px] top-1/3 right-[-100px]" />
        <div className="orb orb-purple w-[350px] h-[350px] bottom-0 left-0" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />

        {/* Floating geometric shapes */}
        <div className="absolute top-[20%] left-[8%] w-16 h-16 rounded-full border border-primary/20 float-slow pointer-events-none opacity-40 hidden md:block" />
        <div className="absolute top-[35%] right-[10%] w-24 h-24 rounded-3xl border border-accent/20 spin-slow pointer-events-none opacity-30 hidden md:block" />
        <div className="absolute bottom-[20%] left-[15%] w-12 h-12 rounded-xl border border-purple-500/20 float-slower pointer-events-none opacity-40 hidden md:block" />

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full z-10"
        >
          <div className="text-center max-w-5xl mx-auto">
            {/* Eyebrow badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 mb-10 border border-primary/20 hover:border-primary/45 transition-colors cursor-pointer group"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse group-hover:scale-125 transition-transform" />
              <span className="text-xs font-semibold text-primary tracking-wide text-shimmer">
                Powered by Gemini 2.5
              </span>
              <span className="text-xs text-muted-foreground">
                · New: JD Matching & AI Chat
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold leading-[1.02] tracking-tight mb-8"
            >
              <motion.span variants={itemVariants} className="block text-foreground/90">
                Your resume,
              </motion.span>
              <motion.span variants={itemVariants} className="gradient-text">
                brutally honest
              </motion.span>
              <br />
              <motion.span variants={itemVariants} className="text-foreground/60">
                feedback in
              </motion.span>{" "}
              <motion.span variants={itemVariants} className="gradient-text">
                30 seconds
              </motion.span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed"
            >
              Stop guessing why you{"'"}re not getting callbacks. Get AI-powered
              analysis that tells you exactly what{"'"}s wrong and exactly how
              to fix it.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 mb-16 px-4"
            >
              <Link
                href="/register"
                className="btn-primary btn-shine pulse-glow text-base px-8 py-4 glow-primary w-full sm:w-auto text-center"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                Analyze my resume — it{"'"}s free
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
              <Link
                href="#how-it-works"
                className="btn-secondary text-base px-8 py-4 w-full sm:w-auto text-center card-hover"
              >
                See how it works
              </Link>
            </motion.div>

            {/* Trust strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.65 }}
              className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-muted-foreground"
            >
              {[
                "No credit card",
                "PDF upload",
                "Results in 30s",
                "Privacy first",
                "Free forever",
              ].map((t) => (
                <span key={t} className="flex items-center gap-1.5 hover:text-foreground transition-colors cursor-default">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.65 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-20 max-w-5xl mx-auto"
          >
            {stats.map((s, i) => (
              <motion.div
                key={s.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65 + i * 0.08 }}
                className="glass rounded-2xl p-6 text-center border border-border/80 hover:border-primary/40 transition-all group glow-card card-hover relative overflow-hidden"
              >
                <div className={`absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r ${s.accent} opacity-80`} />
                <p className="text-4xl font-bold gradient-text mb-1 group-hover:scale-105 transition-transform duration-300 font-mono">
                  {s.value}
                </p>
                <p className="text-sm font-medium text-foreground/80 mb-0.5">
                  {s.label}
                </p>
                <p className="text-xs text-muted-foreground">{s.sub}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* ── Trusted by ──────────────────────────── */}
      <section className="py-12 border-y border-border overflow-hidden bg-secondary/20 relative">
        <div className="noise-overlay opacity-30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <p className="text-center text-xs text-muted-foreground uppercase tracking-widest mb-8">
            Trusted by professionals at
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {trustedBy.map((company) => (
              <span
                key={company}
                className="text-muted-foreground/35 font-bold text-lg hover:text-muted-foreground/75 transition-colors cursor-default"
              >
                {company}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────── */}
      <section id="features" className="py-28 relative">
        <div className="orb orb-purple w-[500px] h-[500px] top-[10%] left-[-150px] opacity-40" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="badge badge-primary mb-6">Features</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-5 tracking-tight">
              Not just a spellchecker.
              <br />
               <span className="gradient-text">
                A career intelligence platform.
               </span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Built for job seekers who want real answers, not vague
              suggestions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className={`relative glass rounded-2xl p-7 border ${f.border} card-hover group overflow-hidden`}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${f.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />
                <div className="relative z-10">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-5 border ${f.border.split(" ")[0]} group-hover:scale-110 transition-transform duration-300`}
                  >
                    <f.icon className={`w-5 h-5 ${f.icon_color}`} />
                  </div>
                  <h3 className="font-bold text-lg mb-2 group-hover:text-primary transition-colors duration-200">{f.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ────────────────────────── */}
      <section
        id="how-it-works"
        className="py-28 border-t border-border/60 relative overflow-hidden"
      >
        <div className="orb orb-blue w-[500px] h-[500px] top-0 right-[-200px] opacity-40" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="badge badge-primary mb-6">How it works</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-5 tracking-tight">
              Three steps to a{" "}
              <span className="gradient-text">better resume</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Animated Connector Line */}
            <div className="hidden md:block absolute top-10 left-[15%] right-[15%] h-[2px] z-0 overflow-hidden">
              <div className="w-full h-full border-t border-dashed border-primary/20" />
              <motion.div 
                className="absolute top-0 left-0 right-0 h-full bg-gradient-to-r from-transparent via-primary/50 to-transparent"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              />
            </div>

            {steps.map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center relative z-10 group"
              >
                <div className="relative inline-flex mb-6">
                  <div className="w-20 h-20 rounded-2xl glass border border-primary/20 group-hover:border-primary/50 flex items-center justify-center transition-all duration-300 shadow-md group-hover:shadow-primary/10">
                    <s.icon className="w-8 h-8 text-primary group-hover:scale-110 transition-transform duration-300" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-primary-foreground text-xs font-bold shadow-lg">
                    {i + 1}
                  </span>
                </div>
                <p className="font-mono text-xs text-primary/50 tracking-widest mb-2 font-semibold">
                  {s.step}
                </p>
                <h3 className="font-bold text-xl mb-3">{s.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                  {s.desc}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link href="/register" className="btn-primary btn-shine text-base px-10 py-4 card-hover shadow-lg">
              Start for free
              <ChevronRight className="w-4 h-4 ml-0.5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Testimonials ────────────────────────── */}
      <section className="py-28 border-t border-border/60 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-20"
          >
            <span className="badge badge-primary mb-6">Testimonials</span>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Real people, <span className="gradient-text">real results</span>
            </h2>
            <p className="text-muted-foreground">
              Join thousands of professionals who landed their next role with
              ResumeAI
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-7 border border-border/80 hover:border-primary/30 transition-all glow-card card-hover flex flex-col relative overflow-hidden"
              >
                <Quote className="absolute right-6 top-6 w-20 h-20 text-foreground/5 opacity-[0.03] pointer-events-none" />
                <div className="flex gap-0.5 mb-5 relative z-10">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <Star
                      key={j}
                      className="w-4 h-4 fill-amber-400 text-amber-400 filter drop-shadow-[0_0_4px_rgba(251,191,36,0.3)]"
                    />
                  ))}
                </div>
                <p className="text-foreground/85 text-sm leading-relaxed mb-6 flex-1 relative z-10 italic">
                  "{t.quote}"
                </p>
                <div className="flex items-center gap-3 pt-4 border-t border-border/60 relative z-10">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-secondary ring-2 ring-primary/25">
                    <Image
                      src={t.avatar}
                      alt={t.name}
                      width={40}
                      height={40}
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Security strip ──────────────────────── */}
      <section className="py-16 border-t border-border/60 bg-secondary/10 relative">
        <div className="noise-overlay opacity-30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[
              {
                icon: Lock,
                title: "End-to-end secure",
                desc: "Your resume is never stored beyond 30 days",
              },
              {
                icon: Globe,
                title: "Global CDN",
                desc: "Fast analysis from anywhere in the world",
              },
              {
                icon: Cpu,
                title: "Advanced Reasoning",
                desc: "Recruiter-trained LLM architecture",
              },
              {
                icon: Shield,
                title: "Privacy first",
                desc: "We never sell or share your data",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-3 p-2 rounded-xl hover:bg-secondary/40 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-secondary border border-border flex items-center justify-center flex-shrink-0 shadow-sm">
                  <item.icon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-sm mb-0.5">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────── */}
      <section className="py-28 border-t border-border/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative glass rounded-2xl sm:rounded-3xl p-6 sm:p-14 border border-primary/10 overflow-hidden animated-border"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
            <div className="orb orb-blue w-64 h-64 top-[-80px] left-1/2 -translate-x-1/2" />
            <div className="absolute inset-0 bg-grid-pattern opacity-10" />

            <div className="relative z-10">
              <span className="badge badge-primary mb-6">Get started free</span>
              <h2 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
                Ready to land your{" "}
                <span className="gradient-text">dream role?</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-10 max-w-md mx-auto">
                Upload your resume now. No credit card, no signup friction —
                just instant AI feedback.
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full">
                <Link
                  href="/register"
                  className="btn-primary btn-shine pulse-glow text-base px-10 py-4 glow-primary w-full sm:w-auto text-center"
                >
                  <Zap className="w-4 h-4 animate-bounce" />
                  Analyze for free
                </Link>
                <Link href="/login" className="btn-ghost text-base w-full sm:w-auto text-center card-hover">
                  Already have an account →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────── */}
      <footer className="py-10 relative">
        <div className="gradient-line absolute top-0 left-0 right-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-bold tracking-tight">
              Resume<span className="gradient-text">AI</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} ResumeAI · All rights reserved
          </p>
          <div className="flex gap-6 text-xs text-muted-foreground font-medium">
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms
            </a>
            <a href="#" className="hover:text-foreground transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
