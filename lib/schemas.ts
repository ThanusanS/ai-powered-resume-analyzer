import { z } from "zod";

// ── Score section schema ──────────────────────────────
export const scoreSectionSchema = z.object({
  score: z.number().min(0).max(100),
  label: z.string().min(1),
  feedback: z.string().min(1),
  tips: z.array(z.string()).min(1).max(10),
});

// ── Action item schema ────────────────────────────────
export const actionItemSchema = z.object({
  priority: z.enum(["high", "medium", "low"]),
  action: z.string().min(1),
  impact: z.string().min(1),
});

// ── Full resume analysis schema ───────────────────────
export const resumeAnalysisSchema = z.object({
  overallScore: z.number().min(0).max(100),
  summary: z.string().min(1),
  sections: z.object({
    atsCompatibility: scoreSectionSchema,
    contentQuality: scoreSectionSchema,
    formatting: scoreSectionSchema,
    impactStatements: scoreSectionSchema,
    keywordsOptimization: scoreSectionSchema,
    skillsAssessment: scoreSectionSchema,
  }),
  strengths: z.array(z.string()).min(1).max(10),
  improvements: z.array(z.string()).min(1).max(10),
  missingKeywords: z.array(z.string()).min(1).max(15),
  suggestedRoles: z.array(z.string()).min(1).max(10),
  actionItems: z.array(actionItemSchema).min(1).max(10),
  industryFit: z.string().min(1),
  experienceLevel: z.string().min(1),
});

// ── JD Match analysis schema ──────────────────────────
export const jdMatchSchema = z.object({
  matchScore: z.number().min(0).max(100),
  matchSummary: z.string().min(1),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  keywordGaps: z.array(
    z.object({
      keyword: z.string(),
      importance: z.enum(["critical", "important", "nice-to-have"]),
      suggestion: z.string(),
    })
  ),
  rewriteSuggestions: z.array(
    z.object({
      section: z.string(),
      original: z.string(),
      improved: z.string(),
      reason: z.string(),
    })
  ),
  overallFit: z.enum(["Excellent", "Strong", "Moderate", "Weak"]),
  experienceAlignment: z.string(),
});

// ── Rewrite response schema ───────────────────────────
export const rewriteResponseSchema = z.object({
  rewrittenText: z.string().min(1),
  changes: z.array(z.string()).min(1),
  impactScore: z.number().min(0).max(100),
});

// ── Chat response schema ──────────────────────────────
export const chatResponseSchema = z.object({
  answer: z.string().min(1),
  suggestions: z.array(z.string()).optional(),
});

// ── Validation helper ─────────────────────────────────
export function validateAIResponse<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
  fallbackMessage = "AI response validation failed"
): T {
  const result = schema.safeParse(data);
  if (result.success) {
    return result.data;
  }
  console.error("AI response validation errors:", result.error.flatten());
  throw new Error(
    `${fallbackMessage}: ${result.error.issues.map((i) => i.message).join(", ")}`
  );
}
