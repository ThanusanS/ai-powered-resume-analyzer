export interface ResumeAnalysis {
  overallScore: number;
  summary: string;
  sections: {
    atsCompatibility: ScoreSection;
    contentQuality: ScoreSection;
    formatting: ScoreSection;
    impactStatements: ScoreSection;
    keywordsOptimization: ScoreSection;
    skillsAssessment: ScoreSection;
  };
  strengths: string[];
  improvements: string[];
  missingKeywords: string[];
  suggestedRoles: string[];
  actionItems: ActionItem[];
  industryFit: string;
  experienceLevel: string;
}

export interface ScoreSection {
  score: number;
  label: string;
  feedback: string;
  tips: string[];
}

export interface ActionItem {
  priority: "high" | "medium" | "low";
  action: string;
  impact: string;
}

export interface Resume {
  $id: string;
  $createdAt: string;
  userId: string;
  fileName: string;
  fileId: string;
  fileSize: number;
  status: "processing" | "completed" | "failed";
  analysisId?: string;
}

export interface Analysis {
  $id: string;
  $createdAt: string;
  resumeId: string;
  userId: string;
  data: string; // JSON stringified ResumeAnalysis
}

export interface User {
  $id: string;
  name: string;
  email: string;
  labels: string[];
  prefs: Record<string, unknown>;
}

// ── JD Matching Types ──────────────────────────────────
export interface KeywordGap {
  keyword: string;
  importance: "critical" | "important" | "nice-to-have";
  suggestion: string;
}

export interface RewriteSuggestion {
  section: string;
  original: string;
  improved: string;
  reason: string;
}

export interface JDMatchResult {
  matchScore: number;
  matchSummary: string;
  matchedSkills: string[];
  missingSkills: string[];
  keywordGaps: KeywordGap[];
  rewriteSuggestions: RewriteSuggestion[];
  overallFit: "Excellent" | "Strong" | "Moderate" | "Weak";
  experienceAlignment: string;
}

// ── Rewrite Types ──────────────────────────────────────
export interface RewriteResult {
  rewrittenText: string;
  changes: string[];
  impactScore: number;
}

// ── Chat Types ─────────────────────────────────────────
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  answer: string;
  suggestions?: string[];
}
