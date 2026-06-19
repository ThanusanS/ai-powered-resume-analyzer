"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Loader2, Copy, Check, X, TrendingUp } from "lucide-react";
import toast from "react-hot-toast";

interface RewriteButtonProps {
  sectionText: string;
  sectionLabel: string;
  resumeSummary: string;
}

interface RewriteResult {
  rewrittenText: string;
  changes: string[];
  impactScore: number;
}

export default function RewriteButton({
  sectionText,
  sectionLabel,
  resumeSummary,
}: RewriteButtonProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RewriteResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleRewrite() {
    setLoading(true);
    try {
      const res = await fetch("/api/rewrite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionText,
          sectionLabel,
          resumeContext: resumeSummary,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Rewrite failed");
      }

      const data = await res.json();
      setResult(data);
      setShowResult(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Rewrite failed");
    } finally {
      setLoading(false);
    }
  }

  function handleCopy() {
    if (result) {
      navigator.clipboard.writeText(result.rewrittenText);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleClose() {
    setShowResult(false);
    setTimeout(() => setResult(null), 300);
  }

  return (
    <>
      <button
        onClick={handleRewrite}
        disabled={loading}
        className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 hover:border-primary/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
      >
        {loading ? (
          <>
            <Loader2 className="w-3 h-3 animate-spin" />
            Rewriting…
          </>
        ) : (
          <>
            <Sparkles className="w-3 h-3 group-hover:rotate-12 transition-transform" />
            Rewrite with AI
          </>
        )}
      </button>

      {/* Result Modal Overlay */}
      <AnimatePresence>
        {showResult && result && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93, y: 20 }}
              transition={{ type: "spring", stiffness: 150, damping: 20 }}
              className="w-full max-w-lg glass-strong rounded-2xl border border-border shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="relative px-6 py-4 border-b border-border">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/3 to-transparent" />
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
                      <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">AI Rewrite</h3>
                      <p className="text-[10px] text-muted-foreground">
                        {sectionLabel}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-400/10 border border-emerald-400/20">
                      <TrendingUp className="w-3 h-3 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-emerald-400">
                        +{result.impactScore}%
                      </span>
                    </div>
                    <button
                      onClick={handleClose}
                      className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
                {/* Rewritten text */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Improved Version
                    </p>
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg glass border border-border hover:border-primary/30 text-muted-foreground hover:text-foreground transition-all"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="glass rounded-xl border border-emerald-500/20 p-4">
                    <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
                      {result.rewrittenText}
                    </p>
                  </div>
                </div>

                {/* Changes made */}
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Changes Made
                  </p>
                  <div className="space-y-2">
                    {result.changes.map((change, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="flex items-start gap-2.5 text-sm"
                      >
                        <span className="text-primary mt-0.5 flex-shrink-0 font-bold">
                          ›
                        </span>
                        <span className="text-foreground/75 leading-snug">
                          {change}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
