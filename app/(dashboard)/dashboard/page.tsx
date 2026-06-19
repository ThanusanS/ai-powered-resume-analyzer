"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { databases, DB_ID, RESUMES_COLLECTION } from "@/lib/appwrite";
import { Query } from "appwrite";
import type { Resume } from "@/lib/types";
import ResumeUploader from "@/components/ResumeUploader";
import Navbar from "@/components/Navbar";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Plus,
  TrendingUp,
  Zap,
  Loader2,
  BarChart3,
  X,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatFileSize } from "@/lib/utils";
import toast from "react-hot-toast";

const handWaving = {
  animate: {
    rotate: [0, 15, -10, 15, 0],
    transition: {
      duration: 1.5,
      repeat: 2,
      repeatDelay: 1,
      ease: "easeInOut",
    },
  },
};

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(true);
  const [showUploader, setShowUploader] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  const fetchResumes = useCallback(async () => {
    if (!user) return;
    try {
      const res = await databases.listDocuments(DB_ID, RESUMES_COLLECTION, [
        Query.equal("userId", user.$id),
        Query.orderDesc("$createdAt"),
        Query.limit(20),
      ]);
      setResumes(res.documents as unknown as Resume[]);
    } catch {
      /* silent */
    } finally {
      setLoadingResumes(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) fetchResumes();
  }, [user, fetchResumes]);

  async function handleDelete(resume: Resume, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm(`Delete "${resume.fileName}"? This cannot be undone.`)) return;

    setDeletingId(resume.$id);
    try {
      const res = await fetch("/api/delete-resume", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeId: resume.$id,
          fileId: resume.fileId,
          analysisId: resume.analysisId || undefined,
          userId: user!.$id,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Delete failed");
      }

      setResumes((prev) => prev.filter((r) => r.$id !== resume.$id));
      toast.success("Resume deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading)
    return (
      <div className="min-h-screen bg-background flex items-center justify-center relative overflow-hidden">
        <div className="orb orb-blue w-[400px] h-[400px] top-1/4 left-1/4" />
        <div className="flex flex-col items-center gap-3 relative z-10">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Loading dashboard…</p>
        </div>
      </div>
    );

  if (!user) return null;

  const completed = resumes.filter((r) => r.status === "completed").length;
  const processing = resumes.filter((r) => r.status === "processing").length;
  const thisWeek = resumes.filter(
    (r) =>
      Date.now() - new Date(r.$createdAt).getTime() < 7 * 24 * 60 * 60 * 1000,
  ).length;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Navbar />

      {/* Ambient backgrounds */}
      <div className="orb orb-blue w-[500px] h-[500px] top-[-100px] right-[-100px] opacity-40" />
      <div className="orb orb-purple w-[400px] h-[400px] bottom-[10%] left-[-150px] opacity-30" />
      <div className="noise-overlay opacity-30" />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-20 relative z-10">
        {/* ── Header ─────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 p-6 sm:p-8 rounded-2xl glass border border-border/60 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 opacity-50" />
          <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-5 z-10">
            <div>
              <p className="text-xs font-mono text-primary/70 tracking-widest uppercase mb-2 font-semibold">
                Overview
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold flex items-center gap-2 tracking-tight">
                Good {getGreeting()},{" "}
                <span className="gradient-text">
                  {user.name?.split(" ")[0]}
                </span>
                <motion.span
                  variants={handWaving}
                  animate="animate"
                  className="inline-block origin-[70%_70%]"
                >
                  👋
                </motion.span>
              </h1>
              <p className="text-muted-foreground mt-2 text-sm sm:text-base">
                {resumes.length === 0
                  ? "Upload your first resume to get started with ATS analysis"
                  : `${completed} ${completed === 1 ? "analysis" : "analyses"} complete · ${thisWeek} this week`}
              </p>
            </div>
            <button
              onClick={() => setShowUploader(true)}
              className="btn-primary btn-shine pulse-glow w-full sm:w-auto shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform"
            >
              <Plus className="w-4.5 h-4.5" />
              New analysis
            </button>
          </div>
        </motion.div>

        {/* ── Stats ──────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
        >
          {[
            {
              label: "Total analyzed",
              value: resumes.length,
              icon: FileText,
              color: "text-primary",
              bg: "bg-primary/10 border-primary/20",
              accent: "from-primary/80 to-primary/20",
            },
            {
              label: "Completed",
              value: completed,
              icon: CheckCircle2,
              color: "text-emerald-400",
              bg: "bg-emerald-400/10 border-emerald-400/20",
              accent: "from-emerald-400/80 to-emerald-400/20",
            },
            {
              label: "Processing",
              value: processing,
              icon: Clock,
              color: "text-yellow-400",
              bg: "bg-yellow-400/10 border-yellow-400/20",
              accent: "from-yellow-400/80 to-yellow-400/20",
            },
            {
              label: "This week",
              value: thisWeek,
              icon: TrendingUp,
              color: "text-accent",
              bg: "bg-accent/10 border-accent/20",
              accent: "from-accent/80 to-accent/20",
            },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className="glass rounded-2xl p-5 border border-border/80 glow-card card-hover relative overflow-hidden group"
            >
              {/* Card Accent Top Bar */}
              <div className={`absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r ${s.accent}`} />
              
              <div className="flex items-center justify-between mb-4 relative z-10">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">
                  {s.label}
                </p>
                <div
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-transform group-hover:scale-110 ${s.bg}`}
                >
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
              </div>
              <p className="text-3xl font-bold font-mono relative z-10 tracking-tight group-hover:text-foreground transition-colors">
                {s.value}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Upload modal overlay ────────────────── */}
        <AnimatePresence>
          {showUploader && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-background/85 backdrop-blur-md z-40 flex items-center justify-center p-4"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowUploader(false);
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.93, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.93, y: 30 }}
                transition={{ type: "spring", stiffness: 100, damping: 18 }}
                className="w-full max-w-2xl glass-strong rounded-2xl sm:rounded-3xl border border-border p-5 sm:p-8 relative shadow-2xl"
              >
                <button
                  onClick={() => setShowUploader(false)}
                  className="absolute top-5 right-5 p-2 rounded-xl hover:bg-secondary transition-all text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
                <div className="flex items-center gap-3 mb-7">
                  <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary animate-pulse" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg tracking-tight">Analyze a resume</h2>
                    <p className="text-sm text-muted-foreground">
                      Upload a PDF and get deep AI insights and ATS scorecards
                    </p>
                  </div>
                </div>
                <ResumeUploader />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Empty upload prompt ─────────────────── */}
        {!showUploader && resumes.length === 0 && !loadingResumes && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-3xl border border-dashed border-primary/20 p-12 sm:p-20 text-center mb-8 relative overflow-hidden"
          >
            {/* Floating particles around empty state */}
            <div className="absolute top-[10%] left-[20%] w-6 h-6 rounded-full border border-primary/10 float-slow opacity-30" />
            <div className="absolute bottom-[15%] right-[25%] w-8 h-8 rounded-full border border-accent/15 float-slower opacity-40" />

            <div className="relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-5 shadow-lg">
                <Zap className="w-9 h-9 text-primary animate-pulse" />
              </div>
              <h3 className="font-bold text-2xl mb-2 tracking-tight">
                Ready to analyze your resume?
              </h3>
              <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-sm sm:text-base">
                Upload your PDF and get a comprehensive AI-powered report with
                scores, feedback, and action items.
              </p>
              <button
                onClick={() => setShowUploader(true)}
                className="btn-primary btn-shine pulse-glow text-base px-8 py-4 shadow-lg shadow-primary/10 hover:scale-[1.02] transition-transform"
              >
                <Plus className="w-4 h-4 mr-0.5" />
                Upload your first resume
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Resume list ─────────────────────────── */}
        {resumes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg tracking-tight">Recent analyses</h2>
              <span className="text-xs text-muted-foreground font-mono bg-secondary/80 border border-border px-2.5 py-1 rounded-full">
                {resumes.length} total
              </span>
            </div>

            {loadingResumes ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <div className="space-y-2.5">
                {resumes.map((resume, i) => (
                  <motion.div
                    key={resume.$id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="group relative overflow-hidden"
                  >
                    {/* Left border slider indicator on hover */}
                    <div className="absolute top-0 bottom-0 left-0 w-[3px] bg-primary scale-y-0 group-hover:scale-y-100 transition-transform duration-300 origin-center rounded-l-xl z-20" />
                    
                    {resume.status === "completed" ? (
                      <Link
                        href={`/analysis/${resume.analysisId || resume.$id}`}
                        className="flex items-center gap-4 glass rounded-xl px-5 py-4 border border-border/80 hover:border-primary/30 group transition-all glow-card hover:bg-secondary/20"
                      >
                        <div className="text-xs font-mono text-muted-foreground/60 w-5 text-center font-medium group-hover:text-primary transition-colors">
                          {(i + 1).toString().padStart(2, "0")}
                        </div>
                        <ResumeRow resume={resume} />
                        <button
                          onClick={(e) => handleDelete(resume, e)}
                          disabled={deletingId === resume.$id}
                          className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-400/10 transition-all text-muted-foreground hover:text-red-400 flex-shrink-0"
                          title="Delete resume"
                        >
                          {deletingId === resume.$id ? (
                            <Loader2 className="w-4.5 h-4.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-4.5 h-4.5" />
                          )}
                        </button>
                        <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                      </Link>
                    ) : (
                      <div className="flex items-center gap-4 glass rounded-xl px-5 py-4 border border-border/80">
                        <div className="text-xs font-mono text-muted-foreground/60 w-5 text-center font-medium">
                          {(i + 1).toString().padStart(2, "0")}
                        </div>
                        <ResumeRow resume={resume} />
                        <button
                          onClick={(e) => handleDelete(resume, e)}
                          disabled={deletingId === resume.$id}
                          className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-400/10 transition-all text-muted-foreground hover:text-red-400 flex-shrink-0"
                          title="Delete resume"
                        >
                          {deletingId === resume.$id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}

function ResumeRow({ resume }: { resume: Resume }) {
  const cfg = {
    completed: {
      icon: CheckCircle2,
      color: "text-emerald-400",
      bg: "bg-emerald-400/10 border-emerald-400/20",
      label: "Completed",
      glow: "drop-shadow-[0_0_6px_rgba(52,211,153,0.2)]",
    },
    processing: {
      icon: Clock,
      color: "text-yellow-400",
      bg: "bg-yellow-400/10 border-yellow-400/20",
      label: "Processing…",
      glow: "drop-shadow-[0_0_6px_rgba(251,191,36,0.2)]",
    },
    failed: {
      icon: AlertCircle,
      color: "text-red-400",
      bg: "bg-red-400/10 border-red-400/20",
      label: "Failed",
      glow: "drop-shadow-[0_0_6px_rgba(248,113,113,0.2)]",
    },
  };
  const s = cfg[resume.status] ?? cfg.failed;

  return (
    <div className="flex items-center gap-3 w-full min-w-0">
      <div className="w-10 h-10 rounded-xl bg-secondary/80 border border-border flex items-center justify-center flex-shrink-0">
        <FileText className="w-4.5 h-4.5 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate pr-2 text-foreground/90">{resume.fileName}</p>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
              <span>{formatFileSize(resume.fileSize)}</span>
              <span>·</span>
              <span>
                {new Date(resume.$createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
          <div
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border font-medium ${s.bg} ${s.color} ${s.glow} self-start sm:self-auto flex-shrink-0`}
          >
            <s.icon className="w-3.5 h-3.5" />
            {s.label}
          </div>
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
