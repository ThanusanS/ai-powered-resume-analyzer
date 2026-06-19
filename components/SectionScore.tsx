"use client";

import { motion } from "framer-motion";
import { 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  FileText, 
  Layout, 
  TrendingUp, 
  Tag, 
  Award, 
  HelpCircle 
} from "lucide-react";
import { useState } from "react";
import { getScoreColor } from "@/lib/utils";
import type { ScoreSection } from "@/lib/types";
import RewriteButton from "./RewriteButton";

interface SectionScoreProps {
  section: ScoreSection;
  index: number;
  showRewrite?: boolean;
  resumeSummary?: string;
}

const getSectionIcon = (label: string) => {
  const l = label.toLowerCase();
  if (l.includes("ats")) return Cpu;
  if (l.includes("content") || l.includes("quality")) return FileText;
  if (l.includes("format") || l.includes("layout")) return Layout;
  if (l.includes("impact") || l.includes("achievement")) return TrendingUp;
  if (l.includes("keyword")) return Tag;
  if (l.includes("skill") || l.includes("experience")) return Award;
  return HelpCircle;
};

const getScoreStyles = (score: number) => {
  if (score >= 80) return {
    bg: "bg-emerald-500/10 border-emerald-500/20",
    text: "text-emerald-400",
    bar: "bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.3)]",
    iconBg: "bg-emerald-500/5 border border-emerald-500/15"
  };
  if (score >= 60) return {
    bg: "bg-yellow-500/10 border-yellow-500/20",
    text: "text-yellow-400",
    bar: "bg-yellow-500 shadow-[0_0_12px_rgba(234,179,8,0.3)]",
    iconBg: "bg-yellow-500/5 border border-yellow-500/15"
  };
  if (score >= 40) return {
    bg: "bg-orange-500/10 border-orange-500/20",
    text: "text-orange-400",
    bar: "bg-orange-500 shadow-[0_0_12px_rgba(249,115,22,0.3)]",
    iconBg: "bg-orange-500/5 border border-orange-500/15"
  };
  return {
    bg: "bg-red-500/10 border-red-500/20",
    text: "text-red-400",
    bar: "bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.3)]",
    iconBg: "bg-red-500/5 border border-red-500/15"
  };
};

export default function SectionScore({ section, index, showRewrite = false, resumeSummary = "" }: SectionScoreProps) {
  const [expanded, setExpanded] = useState(false);
  const Icon = getSectionIcon(section.label);
  const styles = getScoreStyles(section.score);

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-2xl overflow-hidden border border-border/80 hover:border-primary/30 transition-all duration-300"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 sm:p-5 flex items-center gap-4 text-left group/btn"
      >
        {/* Category Icon */}
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover/btn:scale-105 ${styles.iconBg}`}>
          <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${styles.text}`} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="font-semibold text-sm sm:text-base text-foreground tracking-tight group-hover/btn:text-primary transition-colors">
              {section.label}
            </p>
            <div className={`font-mono px-2.5 py-0.5 rounded-lg text-xs font-bold border ${styles.bg} ${styles.text} flex-shrink-0`}>
              {section.score} / 100
            </div>
          </div>
          {/* Progress bar */}
          <div className="h-2 bg-secondary/80 rounded-full overflow-hidden border border-border/30">
            <motion.div
              className={`h-full rounded-full ${styles.bar}`}
              initial={{ width: 0 }}
              animate={{ width: `${section.score}%` }}
              transition={{ duration: 0.8, delay: index * 0.05 + 0.2, ease: "easeOut" }}
            />
          </div>
        </div>

        <div className="text-muted-foreground ml-2 flex-shrink-0 transition-colors group-hover/btn:text-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          className="px-5 pb-5 pt-0 border-t border-border/40 bg-secondary/20"
        >
          <div className="pt-4 space-y-4">
            <div className="p-4 rounded-xl bg-card/60 border border-border/40">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">Feedback</h4>
              <p className="text-sm text-foreground/90 leading-relaxed font-normal">{section.feedback}</p>
            </div>
            
            {section.tips && section.tips.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">Actionable Recommendations</h4>
                <div className="space-y-2">
                  {section.tips.map((tip, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm p-2.5 rounded-lg hover:bg-card/40 transition-colors border border-transparent hover:border-border/30">
                      <span className={`text-xs mt-0.5 w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 font-bold bg-primary/10 text-primary`}>
                        {i + 1}
                      </span>
                      <span className="text-foreground/80 leading-relaxed">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Rewrite button */}
            {showRewrite && section.score < 85 && (
              <div className="pt-3 border-t border-border/30 flex justify-end">
                <RewriteButton
                  sectionText={section.feedback}
                  sectionLabel={section.label}
                  resumeSummary={resumeSummary}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
