"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { databases, DB_ID, ANALYSES_COLLECTION, RESUMES_COLLECTION } from "@/lib/appwrite";
import { Query } from "appwrite";
import type { Analysis, ResumeAnalysis, Resume } from "@/lib/types";
import Navbar from "@/components/Navbar";
import ScoreRing from "@/components/ScoreRing";
import SectionScore from "@/components/SectionScore";
import ChatAssistant from "@/components/ChatAssistant";
import ExportPDF from "@/components/ExportPDF";
import {
  Loader2,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Target,
  Briefcase,
  TrendingUp,
  Tag,
  ChevronRight,
  Sparkles,
  BarChart3,
  MessageCircle,
  Calendar,
  FileText,
  CheckSquare,
  Award,
  CheckCircle
} from "lucide-react";
import { getScoreColor, getScoreLabel, formatFileSize } from "@/lib/utils";
import Link from "next/link";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
} from "recharts";

const priorityConfig = {
  high: {
    label: "High",
    color: "text-red-400",
    bg: "bg-red-500/10 border-red-500/20 hover:bg-red-500/15",
    dot: "bg-red-400",
    glow: "shadow-[0_0_12px_rgba(239,68,68,0.25)]",
  },
  medium: {
    label: "Medium",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10 border-yellow-500/20 hover:bg-yellow-500/15",
    dot: "bg-yellow-400",
    glow: "shadow-[0_0_12px_rgba(234,179,8,0.25)]",
  },
  low: {
    label: "Low",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/15",
    dot: "bg-emerald-400",
    glow: "shadow-[0_0_12px_rgba(16,185,129,0.25)]",
  },
};

type TabType = "overview" | "breakdown" | "keywords" | "action-plan";

export default function AnalysisPage() {
  const { user, loading } = useAuth();
  const params = useParams();
  const router = useRouter();
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [checkedActions, setCheckedActions] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user && params.id) fetchAnalysis(params.id as string);
  }, [user, params.id]);

  useEffect(() => {
    if (params.id) {
      const saved = localStorage.getItem(`resolved-actions-${params.id}`);
      if (saved) {
        try {
          setCheckedActions(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse checked actions", e);
        }
      }
    }
  }, [params.id]);

  async function fetchAnalysis(id: string) {
    try {
      let doc: any = null;
      try {
        // Try fetching as Analysis Document ID first
        doc = await databases.getDocument(
          DB_ID,
          ANALYSES_COLLECTION,
          id
        );
      } catch (err) {
        // If not found, try querying by resumeId (in case the ID passed is a Resume ID)
        const list = await databases.listDocuments(
          DB_ID,
          ANALYSES_COLLECTION,
          [Query.equal("resumeId", id)]
        );
        if (list.documents.length > 0) {
          doc = list.documents[0];
        } else {
          throw new Error("Analysis not found");
        }
      }

      if (doc.userId !== user!.$id) {
        setError("Access denied.");
        return;
      }
      const parsedAnalysis = JSON.parse(doc.data) as ResumeAnalysis;
      setAnalysis(parsedAnalysis);

      // Fetch resume metadata
      try {
        const resumeDoc = (await databases.getDocument(
          DB_ID,
          RESUMES_COLLECTION,
          doc.resumeId
        )) as unknown as Resume;
        setResume(resumeDoc);
      } catch (err) {
        console.error("Failed to fetch resume metadata", err);
      }
    } catch (err) {
      console.error("fetchAnalysis error:", err);
      setError("Analysis not found or still processing.");
    } finally {
      setFetching(false);
    }
  }

  const toggleAction = (idx: number) => {
    const next = { ...checkedActions, [idx]: !checkedActions[idx] };
    setCheckedActions(next);
    localStorage.setItem(`resolved-actions-${params.id}`, JSON.stringify(next));
  };

  if (loading || fetching)
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Loader2 className="w-9 h-9 animate-spin text-primary" />
          </div>
          <div className="absolute inset-0 rounded-3xl bg-primary/5 blur-xl" />
        </div>
        <p className="text-muted-foreground text-sm font-medium">
          Loading your analysis…
        </p>
      </div>
    );

  if (error)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="font-bold text-xl mb-2">Something went wrong</h2>
          <p className="text-muted-foreground mb-6 text-sm">{error}</p>
          <Link href="/dashboard" className="btn-primary">
            Back to dashboard
          </Link>
        </div>
      </div>
    );

  if (!analysis) return null;

  const sections = Object.values(analysis.sections);
  const radarData = sections.map((s) => ({
    subject: s.label.split(" ")[0],
    score: s.score,
    fullMark: 100,
  }));
  const barData = sections.map((s) => ({
    name: s.label.split(" ")[0],
    score: s.score,
  }));

  const getBarColor = (score: number) => {
    if (score >= 80) return "hsl(160 84% 39%)";
    if (score >= 60) return "hsl(45 96% 51%)";
    if (score >= 40) return "hsl(24 95% 53%)";
    return "hsl(0 84% 60%)";
  };

  const totalActions = analysis.actionItems.length;
  const completedActions = Object.values(checkedActions).filter(Boolean).length;
  const actionProgress = totalActions > 0 ? Math.round((completedActions / totalActions) * 100) : 0;

  const tabs = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "breakdown", label: "Detailed Audit", icon: Target },
    { id: "keywords", label: "Keywords & Skills", icon: Tag },
    { id: "action-plan", label: `Action Plan (${completedActions}/${totalActions})`, icon: CheckSquare },
  ] as const;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Ambient background orbs */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="orb orb-blue w-[600px] h-[600px] -top-40 -right-40 opacity-20" />
        <div className="orb orb-purple w-[400px] h-[400px] bottom-1/4 -left-40 opacity-15" />
      </div>

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        {/* ── Breadcrumb ───────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-muted-foreground mb-6"
        >
          <Link
            href="/dashboard"
            className="hover:text-foreground transition-colors flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-border" />
          <span className="text-foreground font-medium">Analysis Report</span>
        </motion.div>

        {/* ── Document Info Banner ─────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl border border-border p-4 mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-foreground truncate max-w-xs sm:max-w-md">
                {resume?.fileName || "Resume Document"}
              </h2>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                <span>PDF</span>
                {resume?.fileSize && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{formatFileSize(resume.fileSize)}</span>
                  </>
                )}
                <span className="w-1 h-1 rounded-full bg-border" />
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {resume?.$createdAt ? new Date(resume.$createdAt).toLocaleDateString() : new Date().toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            <ExportPDF analysis={analysis} analysisId={params.id as string} />
            <button
              onClick={() => setChatOpen(true)}
              className="glass rounded-xl border border-border px-4 py-2 text-xs font-semibold hover:border-primary/30 transition-all flex items-center gap-2 group"
            >
              <MessageCircle className="w-3.5 h-3.5 text-primary group-hover:scale-110 transition-transform" />
              <span>AI Coach</span>
            </button>
          </div>
        </motion.div>

        {/* ── Segmented Navigation Tabs ────────── */}
        <div className="mb-8 overflow-x-auto no-scrollbar glass rounded-2xl p-1 border border-border/80 flex items-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-medium transition-all flex-1 min-w-[140px] whitespace-nowrap ${
                  isActive ? "text-primary-foreground font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-secondary/40"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab"
                    className="absolute inset-0 bg-gradient-to-r from-primary via-purple-600 to-primary/80 rounded-xl z-0"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ── Tab Content Views ────────────────── */}
        <AnimatePresence mode="wait">
          {/* TAB 1: EXECUTIVE OVERVIEW */}
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* Hero Score card */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass rounded-3xl border border-border p-6 flex flex-col items-center justify-center text-center relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent opacity-60" />
                  <ScoreRing score={analysis.overallScore} size={150} strokeWidth={11} />
                  <span className={`badge mt-4 font-bold ${analysis.overallScore >= 75 ? "badge-success" : analysis.overallScore >= 55 ? "badge-warning" : "badge-error"}`}>
                    {getScoreLabel(analysis.overallScore)}
                  </span>
                </div>

                <div className="md:col-span-2 glass rounded-3xl border border-border p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/3" />
                  <div>
                    <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                      Executive Summary
                    </h3>
                    <p className="text-foreground/85 text-sm sm:text-base leading-relaxed font-normal">
                      {analysis.summary}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border/60">
                    <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/40">
                      <span className="text-xs text-muted-foreground block mb-0.5">Experience Level</span>
                      <span className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-primary" />
                        {analysis.experienceLevel}
                      </span>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-secondary/40 border border-border/40">
                      <span className="text-xs text-muted-foreground block mb-0.5">Target Industry Fit</span>
                      <span className="font-semibold text-sm text-foreground flex items-center gap-1.5 truncate">
                        <TrendingUp className="w-4 h-4 text-accent" />
                        {analysis.industryFit}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass rounded-2xl border border-border p-5 sm:p-6">
                  <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    Score Radar Distribution
                  </h3>
                  <div className="w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height={260}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="hsl(var(--border) / 0.8)" />
                        <PolarAngleAxis
                          dataKey="subject"
                          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10, fontWeight: 500 }}
                        />
                        <Radar
                          dataKey="score"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary))"
                          fillOpacity={0.15}
                          strokeWidth={2.5}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            fontSize: "11px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass rounded-2xl border border-border p-5 sm:p-6">
                  <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent" />
                    Dimension Breakdown
                  </h3>
                  <div className="w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={barData} layout="vertical" margin={{ left: -10, right: 10 }}>
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={60}
                          tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))", fontWeight: 500 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "12px",
                            fontSize: "11px",
                            color: "hsl(var(--foreground))",
                          }}
                        />
                        <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                          {barData.map((d, i) => (
                            <Cell key={i} fill={getBarColor(d.score)} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Quick Best Fit Roles */}
              <div className="glass rounded-2xl border border-border p-6">
                <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  Recommended Best-Fit Career Paths
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {analysis.suggestedRoles.map((role, i) => (
                    <div
                      key={role}
                      className="p-4 rounded-xl bg-secondary/20 border border-border/40 flex items-center justify-between group hover:border-primary/30 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono text-muted-foreground">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-medium text-foreground">{role}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: DETAILED AUDIT */}
          {activeTab === "breakdown" && (
            <motion.div
              key="breakdown"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-4 max-w-4xl mx-auto"
            >
              <div className="mb-2">
                <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Score breakdown & Recommendations
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Select a section to inspect detailed feedback, scores, and access the AI text rewriter.
                </p>
              </div>
              <div className="space-y-3">
                {sections.map((s, i) => (
                  <SectionScore
                    key={s.label}
                    section={s}
                    index={i}
                    showRewrite
                    resumeSummary={analysis.summary}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 3: KEYWORDS & SKILLS */}
          {activeTab === "keywords" && (
            <motion.div
              key="keywords"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {/* Missing keywords panel */}
              <div className="md:col-span-2 glass rounded-2xl border border-border p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-base text-foreground mb-1.5 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-primary" />
                    Missing Industry Keywords
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    ATS search optimization matches resumes with critical JD terms. Incorporate these key missing phrases naturally in your achievements:
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {analysis.missingKeywords && analysis.missingKeywords.length > 0 ? (
                      analysis.missingKeywords.map((kw) => (
                        <div
                          key={kw}
                          className="px-3 py-1.5 rounded-xl bg-secondary/50 border border-border/80 hover:border-primary/20 text-xs font-semibold text-foreground flex items-center gap-1.5 hover:scale-102 transition-transform"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {kw}
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-emerald-400 font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        No critical keywords missing! Awesome job!
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-8 p-4 rounded-xl bg-primary/5 border border-primary/10 flex items-start gap-3">
                  <Lightbulb className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Pro Tip:</strong> Place missing keywords inside action bullet points that outline your direct results. Avoid keyword stuffing or simply listing terms in a skills block, as modern parsers check formatting syntax.
                  </p>
                </div>
              </div>

              {/* Best Fit Career Roles */}
              <div className="glass rounded-2xl border border-border p-6">
                <h3 className="font-bold text-base text-foreground mb-1.5 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-accent" />
                  Best-Fit Careers
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Based on your resume skills profile and experience keywords:
                </p>
                <div className="space-y-3">
                  {analysis.suggestedRoles.map((role, i) => (
                    <div
                      key={role}
                      className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 border border-border/40 hover:bg-secondary/50 transition-colors"
                    >
                      <span className="text-xs font-mono text-muted-foreground font-bold bg-secondary/80 border border-border/40 w-6 h-6 rounded-lg flex items-center justify-center">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-foreground/90">{role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 4: AI ACTION PLAN */}
          {activeTab === "action-plan" && (
            <motion.div
              key="action-plan"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Progress and status */}
              <div className="glass rounded-2xl border border-border p-5 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div>
                    <h3 className="font-bold text-base text-foreground flex items-center gap-2">
                      <CheckSquare className="w-5 h-5 text-primary" />
                      Interactive Resolution Checklist
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Mark action items as resolved as you update your resume draft to keep track of optimization progress.
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-bold text-foreground">
                      {completedActions} of {totalActions} Fixed
                    </span>
                    <span className="text-xs font-semibold text-primary block">
                      {actionProgress}% Complete
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="h-3 bg-secondary/80 rounded-full overflow-hidden border border-border/30 p-0.5">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-primary via-purple-500 to-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${actionProgress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>
              </div>

              {/* Strengths / Improvements comparison */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass rounded-2xl border border-emerald-500/20 p-5 sm:p-6 bg-emerald-500/[0.01]">
                  <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2 border-b border-border/40 pb-2">
                    <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                    Key Identified Strengths
                  </h3>
                  <ul className="space-y-3">
                    {analysis.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm p-2 rounded-lg hover:bg-emerald-500/[0.02] transition-colors">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                          ✓
                        </span>
                        <span className="text-foreground/85 leading-relaxed font-normal">{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass rounded-2xl border border-red-500/20 p-5 sm:p-6 bg-red-500/[0.01]">
                  <h3 className="font-bold text-sm text-foreground mb-4 flex items-center gap-2 border-b border-border/40 pb-2">
                    <AlertTriangle className="w-4.5 h-4.5 text-red-400" />
                    Crucial Areas to Improve
                  </h3>
                  <ul className="space-y-3">
                    {analysis.improvements.map((imp, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm p-2 rounded-lg hover:bg-red-500/[0.02] transition-colors">
                        <span className="w-5 h-5 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                          !
                        </span>
                        <span className="text-foreground/85 leading-relaxed font-normal">{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action items checklist */}
              <div className="space-y-3">
                <h3 className="font-bold text-sm text-foreground px-1">Detailed Action Steps</h3>
                <div className="grid grid-cols-1 gap-3">
                  {analysis.actionItems.map((item, i) => {
                    const c = priorityConfig[item.priority];
                    const isChecked = !!checkedActions[i];
                    return (
                      <motion.div
                        key={i}
                        onClick={() => toggleAction(i)}
                        className={`rounded-2xl p-5 border cursor-pointer select-none transition-all duration-300 ${
                          isChecked 
                            ? "bg-secondary/25 border-border/40 opacity-60 shadow-none scale-99" 
                            : `glass ${c.bg} ${c.glow} border-border/80 hover:border-primary/40`
                        }`}
                        whileHover={isChecked ? {} : { y: -2 }}
                      >
                        <div className="flex items-start gap-4">
                          {/* Custom Checkbox */}
                          <div className={`w-5 h-5 rounded-md border flex items-center justify-center mt-1 flex-shrink-0 transition-colors ${
                            isChecked ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground group-hover:border-primary"
                          }`}>
                            {isChecked && (
                              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-3.5 h-3.5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                              </svg>
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                              <span className={`text-[10px] uppercase font-bold tracking-wider font-mono ${c.color} px-2 py-0.5 rounded-full bg-secondary/80 border border-border/30`}>
                                {c.label} Priority
                              </span>
                            </div>
                            <h4 className={`font-semibold text-sm sm:text-base text-foreground leading-snug mb-1 transition-all ${
                              isChecked ? "line-through text-muted-foreground" : ""
                            }`}>
                              {item.action}
                            </h4>
                            <p className={`text-xs transition-colors ${isChecked ? "text-muted-foreground" : "text-muted-foreground/90"}`}>
                              <span className="text-emerald-400 font-semibold">Impact score improvement:</span> {item.impact}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Call To Action footer ────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center max-w-md mx-auto"
        >
          <Link href="/dashboard" className="btn-primary w-full text-sm py-3.5 shadow-lg shadow-primary/20">
            <Sparkles className="w-4 h-4" />
            Analyze another resume
          </Link>
        </motion.div>
      </main>

      {/* Chat Assistant */}
      <AnimatePresence>
        {chatOpen && (
          <ChatAssistant
            analysisContext={JSON.stringify(analysis)}
            isOpen={chatOpen}
            onClose={() => setChatOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating chat assistant triggers */}
      {!chatOpen && (
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30 z-50 group border border-primary/20"
        >
          <MessageCircle className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-400 rounded-full animate-pulse border-2 border-background" />
        </motion.button>
      )}
    </div>
  );
}
