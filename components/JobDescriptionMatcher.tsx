"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Loader2,
  X,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Target,
  Zap,
} from "lucide-react";
import { cn, getScoreColor, getScoreBg } from "@/lib/utils";
import type { JDMatchResult, KeywordGap } from "@/lib/types";
import toast from "react-hot-toast";

interface JobDescriptionMatcherProps {
  file: File | null;
  userId: string;
}

const fitColors: Record<string, string> = {
  Excellent: "bg-emerald-400/15 text-emerald-400 border-emerald-400/30",
  Strong: "bg-blue-400/15 text-blue-400 border-blue-400/30",
  Moderate: "bg-yellow-400/15 text-yellow-400 border-yellow-400/30",
  Weak: "bg-red-400/15 text-red-400 border-red-400/30",
};

const fitGlows: Record<string, string> = {
  Excellent: "shadow-[0_0_30px_hsl(160_84%_39%/0.15)]",
  Strong: "shadow-[0_0_30px_hsl(213_94%_65%/0.15)]",
  Moderate: "shadow-[0_0_30px_hsl(45_96%_51%/0.15)]",
  Weak: "shadow-[0_0_30px_hsl(0_84%_60%/0.15)]",
};

const importanceColors: Record<string, string> = {
  critical: "bg-red-400/15 text-red-400 border-red-400/25",
  important: "bg-yellow-400/15 text-yellow-400 border-yellow-400/25",
  "nice-to-have": "bg-blue-400/15 text-blue-400 border-blue-400/25",
};

export default function JobDescriptionMatcher({
  file,
  userId,
}: JobDescriptionMatcherProps) {
  const [jdText, setJdText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<JDMatchResult | null>(null);
  const [expandedGaps, setExpandedGaps] = useState<Set<number>>(new Set());

  function toggleGap(index: number) {
    setExpandedGaps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleAnalyze() {
    if (!file) {
      toast.error("Please upload a resume first");
      return;
    }
    if (!jdText.trim()) {
      toast.error("Please paste a job description");
      return;
    }

    setLoading(true);
    setProgress(10);
    setResult(null);

    const progressInterval = setInterval(() => {
      setProgress((p) => (p >= 85 ? 85 : p + Math.random() * 12));
    }, 600);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("jobDescription", jdText);
      formData.append("userId", userId);

      const res = await fetch("/api/match-jd", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Match analysis failed");
      }

      const data: JDMatchResult = await res.json();
      setProgress(100);
      setResult(data);
      toast.success("Match analysis complete!");
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to analyze match"
      );
    } finally {
      clearInterval(progressInterval);
      setLoading(false);
      setProgress(0);
    }
  }

  // Inline score ring for match score
  function MatchScoreRing({ score }: { score: number }) {
    const size = 120;
    const strokeWidth = 8;
    const radius = (size - strokeWidth * 2) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (score / 100) * circumference;
    const color = getScoreBg(score);

    return (
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke="hsl(220 20% 16%)"
            fill="none"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke={color}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            style={{ filter: `drop-shadow(0 0 10px ${color}50)` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className={`text-2xl font-bold font-mono ${getScoreColor(score)}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, type: "spring" }}
          >
            {score}%
          </motion.span>
          <span className="text-[10px] text-muted-foreground font-mono mt-0.5">
            MATCH
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl border border-border p-5 sm:p-6 glow-card"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">
              Job Description Matcher
            </h3>
            <p className="text-xs text-muted-foreground">
              See how well your resume matches a specific role
            </p>
          </div>
        </div>

        <textarea
          value={jdText}
          onChange={(e) => setJdText(e.target.value)}
          placeholder="Paste the full job description here…"
          rows={6}
          className="input-field input-field-glow resize-none mb-4 font-sans"
          disabled={loading}
        />

        {/* Progress Bar */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 space-y-2"
            >
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Analyzing match with AI…
                </span>
                <span className="text-primary font-mono">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={handleAnalyze}
          disabled={loading || !file || !jdText.trim()}
          className="btn-primary w-full text-sm py-3 btn-shine"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Matching…
              </>
            ) : (
              <>
                <Target className="w-4 h-4" /> Analyze Match
              </>
            )}
          </span>
        </button>

        {!file && (
          <p className="text-xs text-yellow-400/80 mt-2 text-center flex items-center justify-center gap-1.5">
            <AlertTriangle className="w-3 h-3" />
            Upload a resume above to enable matching
          </p>
        )}
      </motion.div>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5"
          >
            {/* Score + Fit Header */}
            <div
              className={cn(
                "glass rounded-2xl border border-border p-6 glow-card",
                fitGlows[result.overallFit]
              )}
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Match Results
                </h3>
                <button
                  onClick={() => setResult(null)}
                  className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                <MatchScoreRing score={result.matchScore} />

                <div className="flex-1 space-y-3 text-center sm:text-left">
                  {/* Fit Badge */}
                  <div className="flex items-center gap-3 justify-center sm:justify-start">
                    <span
                      className={cn(
                        "badge text-sm px-4 py-1.5 font-semibold",
                        fitColors[result.overallFit]
                      )}
                    >
                      {result.overallFit} Fit
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {result.matchSummary}
                  </p>
                </div>
              </div>
            </div>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Matched Skills */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 }}
                className="glass rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Matched Skills
                  </h4>
                  <span className="badge badge-success ml-auto text-[10px]">
                    {result.matchedSkills.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.matchedSkills.map((skill, i) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.2 + i * 0.04 }}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-400/10 text-emerald-400 border border-emerald-400/20"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      {skill}
                    </motion.span>
                  ))}
                  {result.matchedSkills.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No matching skills detected
                    </p>
                  )}
                </div>
              </motion.div>

              {/* Missing Skills */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Missing Skills
                  </h4>
                  <span className="badge badge-error ml-auto text-[10px]">
                    {result.missingSkills.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.missingSkills.map((skill, i) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.25 + i * 0.04 }}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-400/10 text-red-400 border border-red-400/20"
                    >
                      <XCircle className="w-3 h-3" />
                      {skill}
                    </motion.span>
                  ))}
                  {result.missingSkills.length === 0 && (
                    <p className="text-xs text-muted-foreground">
                      No missing skills — great match!
                    </p>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Keyword Gaps */}
            {result.keywordGaps.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Keyword Gaps
                  </h4>
                </div>
                <div className="space-y-2">
                  {result.keywordGaps.map((gap: KeywordGap, i: number) => (
                    <div
                      key={i}
                      className="rounded-xl border border-border bg-secondary/30 overflow-hidden"
                    >
                      <button
                        onClick={() => toggleGap(i)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-secondary/50 transition-colors"
                      >
                        <span className="text-sm font-medium text-foreground flex-1">
                          {gap.keyword}
                        </span>
                        <span
                          className={cn(
                            "badge text-[10px] capitalize",
                            importanceColors[gap.importance]
                          )}
                        >
                          {gap.importance}
                        </span>
                        {expandedGaps.has(i) ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      <AnimatePresence>
                        {expandedGaps.has(i) && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-border"
                          >
                            <p className="px-4 py-3 text-sm text-muted-foreground">
                              <span className="text-primary font-medium">
                                Suggestion:{" "}
                              </span>
                              {gap.suggestion}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Rewrite Suggestions */}
            {result.rewriteSuggestions.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-4 h-4 text-accent" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Rewrite Suggestions
                  </h4>
                </div>
                <div className="space-y-4">
                  {result.rewriteSuggestions.map((sug, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45 + i * 0.08 }}
                      className="rounded-xl border border-border overflow-hidden"
                    >
                      <div className="px-4 py-2.5 bg-secondary/40 border-b border-border">
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                          {sug.section}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
                        {/* Before */}
                        <div className="p-4 space-y-1.5">
                          <span className="text-[10px] font-semibold text-red-400 uppercase tracking-widest">
                            Before
                          </span>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {sug.original}
                          </p>
                        </div>
                        {/* After */}
                        <div className="p-4 space-y-1.5 bg-emerald-400/[0.03]">
                          <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-widest">
                            After
                          </span>
                          <p className="text-sm text-foreground/90 leading-relaxed">
                            {sug.improved}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 py-2.5 bg-secondary/20 border-t border-border flex items-center gap-2">
                        <ArrowRight className="w-3 h-3 text-accent" />
                        <span className="text-xs text-muted-foreground">
                          {sug.reason}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Experience Alignment */}
            {result.experienceAlignment && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass rounded-2xl border border-border p-5"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <h4 className="text-sm font-semibold text-foreground">
                    Experience Alignment
                  </h4>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {result.experienceAlignment}
                </p>
              </motion.div>
            )}

            {/* Close Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              onClick={() => setResult(null)}
              className="btn-secondary w-full text-sm py-3"
            >
              <X className="w-4 h-4" /> Close Results
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
