"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Loader2, FileDown } from "lucide-react";
import type { ResumeAnalysis } from "@/lib/types";
import toast from "react-hot-toast";

interface ExportPDFProps {
  analysis: ResumeAnalysis;
  analysisId: string;
}

export default function ExportPDF({ analysis, analysisId }: ExportPDFProps) {
  const [loading, setLoading] = useState(false);

  async function generatePDF() {
    setLoading(true);
    try {
      const { default: jsPDF } = await import("jspdf");
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 18;
      const contentWidth = pageWidth - margin * 2;
      let y = margin;

      const colors = {
        primary: [79, 142, 247] as [number, number, number],
        dark: [20, 24, 36] as [number, number, number],
        text: [220, 225, 235] as [number, number, number],
        muted: [140, 150, 170] as [number, number, number],
        emerald: [52, 211, 153] as [number, number, number],
        red: [248, 113, 113] as [number, number, number],
        yellow: [250, 204, 21] as [number, number, number],
        orange: [251, 146, 60] as [number, number, number],
        white: [255, 255, 255] as [number, number, number],
      };

      function getScoreColor(score: number): [number, number, number] {
        if (score >= 80) return colors.emerald;
        if (score >= 60) return colors.yellow;
        if (score >= 40) return colors.orange;
        return colors.red;
      }

      function checkPageBreak(needed: number) {
        if (y + needed > doc.internal.pageSize.getHeight() - margin) {
          doc.addPage();
          y = margin;
        }
      }

      function drawSectionHeader(title: string) {
        checkPageBreak(15);
        doc.setFillColor(...colors.primary);
        doc.roundedRect(margin, y, 3, 8, 1, 1, "F");
        doc.setTextColor(...colors.white);
        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");
        doc.text(title, margin + 7, y + 6);
        y += 14;
      }

      // ── Header ──────────────────────
      doc.setFillColor(15, 18, 28);
      doc.rect(0, 0, pageWidth, 55, "F");
      doc.setFillColor(...colors.primary);
      doc.rect(0, 0, pageWidth, 3, "F");

      doc.setTextColor(...colors.white);
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.text("Resume Analysis Report", margin, 22);

      doc.setFontSize(9);
      doc.setTextColor(...colors.muted);
      doc.setFont("helvetica", "normal");
      doc.text(
        `Generated: ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
        margin,
        30
      );
      doc.text(`Analysis ID: ${analysisId.slice(0, 12)}...`, margin, 36);

      // Overall score circle
      const scoreX = pageWidth - margin - 18;
      const scoreY = 26;
      doc.setFillColor(...getScoreColor(analysis.overallScore));
      doc.circle(scoreX, scoreY, 14, "F");
      doc.setTextColor(...colors.dark);
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      const scoreText = String(analysis.overallScore);
      doc.text(scoreText, scoreX - doc.getTextWidth(scoreText) / 2, scoreY + 3);
      doc.setFontSize(7);
      doc.setTextColor(...colors.muted);
      doc.text("/100", scoreX - 5, scoreY + 10);

      // Badges
      y = 46;
      doc.setFontSize(8);
      doc.setTextColor(...colors.primary);
      doc.text(
        `${analysis.experienceLevel}  ·  ${analysis.industryFit}`,
        margin,
        y
      );

      y = 62;

      // ── Summary ──────────────────────
      drawSectionHeader("Summary");
      doc.setFontSize(10);
      doc.setTextColor(...colors.text);
      doc.setFont("helvetica", "normal");
      const summaryLines = doc.splitTextToSize(analysis.summary, contentWidth);
      doc.text(summaryLines, margin, y);
      y += summaryLines.length * 5 + 8;

      // ── Score Breakdown ──────────────
      drawSectionHeader("Score Breakdown");
      const sections = Object.values(analysis.sections);
      sections.forEach((section) => {
        checkPageBreak(18);

        // Score badge
        const scoreCol = getScoreColor(section.score);
        doc.setFillColor(...scoreCol);
        doc.roundedRect(margin, y - 3, 14, 8, 2, 2, "F");
        doc.setTextColor(...colors.dark);
        doc.setFontSize(9);
        doc.setFont("helvetica", "bold");
        const secScoreStr = String(section.score);
        doc.text(secScoreStr, margin + 7 - doc.getTextWidth(secScoreStr) / 2, y + 2.5);

        // Label
        doc.setTextColor(...colors.white);
        doc.setFontSize(10);
        doc.text(section.label, margin + 18, y + 2.5);

        // Progress bar background
        const barX = margin + 18;
        const barY = y + 6;
        const barW = contentWidth - 18;
        doc.setFillColor(40, 44, 56);
        doc.roundedRect(barX, barY, barW, 2.5, 1, 1, "F");
        doc.setFillColor(...scoreCol);
        doc.roundedRect(barX, barY, barW * (section.score / 100), 2.5, 1, 1, "F");

        y += 12;

        // Feedback
        doc.setFontSize(8.5);
        doc.setTextColor(...colors.muted);
        doc.setFont("helvetica", "normal");
        const feedbackLines = doc.splitTextToSize(section.feedback, contentWidth - 4);
        checkPageBreak(feedbackLines.length * 4 + 4);
        doc.text(feedbackLines, margin + 2, y);
        y += feedbackLines.length * 4 + 3;

        // Tips
        section.tips.forEach((tip) => {
          checkPageBreak(8);
          doc.setTextColor(...colors.primary);
          doc.text("›", margin + 4, y);
          doc.setTextColor(...colors.text);
          doc.setFontSize(8);
          const tipLines = doc.splitTextToSize(tip, contentWidth - 12);
          doc.text(tipLines, margin + 9, y);
          y += tipLines.length * 3.8 + 2;
        });

        y += 4;
      });

      // ── Action Items ─────────────────
      drawSectionHeader("Action Items");
      analysis.actionItems.forEach((item, i) => {
        checkPageBreak(16);
        const priorityCol =
          item.priority === "high"
            ? colors.red
            : item.priority === "medium"
              ? colors.yellow
              : colors.emerald;

        doc.setFillColor(...priorityCol);
        doc.circle(margin + 3, y + 1, 1.5, "F");

        doc.setTextColor(...priorityCol);
        doc.setFontSize(7);
        doc.setFont("helvetica", "bold");
        doc.text(item.priority.toUpperCase(), margin + 7, y + 2);

        doc.setTextColor(...colors.white);
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        const actionLines = doc.splitTextToSize(item.action, contentWidth - 10);
        doc.text(actionLines, margin + 4, y + 7);
        y += 7 + actionLines.length * 4;

        doc.setTextColor(...colors.emerald);
        doc.setFontSize(7.5);
        doc.text("Impact: ", margin + 4, y);
        doc.setTextColor(...colors.muted);
        const impactW = doc.getTextWidth("Impact: ");
        const impactLines = doc.splitTextToSize(item.impact, contentWidth - 10 - impactW);
        doc.text(impactLines, margin + 4 + impactW, y);
        y += impactLines.length * 3.5 + 5;
      });

      // ── Strengths & Improvements ─────
      checkPageBreak(30);
      drawSectionHeader("Strengths");
      analysis.strengths.forEach((s) => {
        checkPageBreak(8);
        doc.setTextColor(...colors.emerald);
        doc.setFontSize(8);
        doc.text("✓", margin + 3, y);
        doc.setTextColor(...colors.text);
        const sLines = doc.splitTextToSize(s, contentWidth - 12);
        doc.text(sLines, margin + 9, y);
        y += sLines.length * 4 + 2;
      });
      y += 4;

      drawSectionHeader("Areas to Improve");
      analysis.improvements.forEach((imp) => {
        checkPageBreak(8);
        doc.setTextColor(...colors.red);
        doc.setFontSize(8);
        doc.text("↑", margin + 3, y);
        doc.setTextColor(...colors.text);
        const iLines = doc.splitTextToSize(imp, contentWidth - 12);
        doc.text(iLines, margin + 9, y);
        y += iLines.length * 4 + 2;
      });
      y += 4;

      // ── Missing Keywords ─────────────
      drawSectionHeader("Missing Keywords");
      let kwX = margin;
      analysis.missingKeywords.forEach((kw) => {
        checkPageBreak(10);
        const kwWidth = doc.getTextWidth(kw) + 8;
        if (kwX + kwWidth > pageWidth - margin) {
          kwX = margin;
          y += 9;
        }
        doc.setFillColor(79, 142, 247, 30);
        doc.setDrawColor(...colors.primary);
        doc.roundedRect(kwX, y - 3, kwWidth, 7, 2, 2, "FD");
        doc.setTextColor(...colors.primary);
        doc.setFontSize(7.5);
        doc.text(kw, kwX + 4, y + 1.5);
        kwX += kwWidth + 3;
      });
      y += 14;

      // ── Suggested Roles ──────────────
      drawSectionHeader("Best-Fit Roles");
      analysis.suggestedRoles.forEach((role, i) => {
        checkPageBreak(8);
        doc.setTextColor(...colors.muted);
        doc.setFontSize(8);
        doc.text(String(i + 1).padStart(2, "0"), margin + 2, y);
        doc.setTextColor(...colors.white);
        doc.setFontSize(9);
        doc.text(role, margin + 12, y);
        y += 6;
      });

      // ── Footer ───────────────────────
      const pageCount = doc.getNumberOfPages();
      for (let p = 1; p <= pageCount; p++) {
        doc.setPage(p);
        const pageH = doc.internal.pageSize.getHeight();
        doc.setFillColor(...colors.primary);
        doc.rect(0, pageH - 2, pageWidth, 2, "F");
        doc.setTextColor(...colors.muted);
        doc.setFontSize(7);
        doc.text(
          `ResumeAI Analysis Report · Page ${p} of ${pageCount}`,
          pageWidth / 2,
          pageH - 5,
          { align: "center" }
        );
      }

      doc.save("resume-analysis-report.pdf");
      toast.success("PDF report downloaded!");
    } catch (err: unknown) {
      console.error("PDF generation error:", err);
      toast.error("Failed to generate PDF");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={generatePDF}
      disabled={loading}
      className="glass rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:border-primary/30 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span>Generating…</span>
        </>
      ) : (
        <>
          <FileDown className="w-4 h-4 text-primary group-hover:scale-110 transition-transform" />
          <span>Export PDF</span>
        </>
      )}
    </motion.button>
  );
}
