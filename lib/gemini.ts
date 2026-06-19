import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ResumeAnalysis, JDMatchResult, RewriteResult, ChatMessage, ChatResponse } from "./types";
import {
  resumeAnalysisSchema,
  jdMatchSchema,
  rewriteResponseSchema,
  chatResponseSchema,
  validateAIResponse,
} from "./schemas";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function getModel(temperature = 0.3) {
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature,
    },
  });
}

// ── Resume Analysis ──────────────────────────────────────
const ANALYSIS_PROMPT = `You are an expert resume analyst and career coach with 15+ years of experience.

Analyze this resume and return ONLY valid JSON in this exact structure:
{
  "overallScore": <number 0-100>,
  "summary": "<2-3 sentence summary of the candidate>",
  "sections": {
    "atsCompatibility": { "score": <0-100>, "label": "ATS Compatibility", "feedback": "<specific feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] },
    "contentQuality": { "score": <0-100>, "label": "Content Quality", "feedback": "<feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] },
    "formatting": { "score": <0-100>, "label": "Formatting & Structure", "feedback": "<feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] },
    "impactStatements": { "score": <0-100>, "label": "Impact & Achievements", "feedback": "<feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] },
    "keywordsOptimization": { "score": <0-100>, "label": "Keywords Optimization", "feedback": "<feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] },
    "skillsAssessment": { "score": <0-100>, "label": "Skills Assessment", "feedback": "<feedback>", "tips": ["<tip1>", "<tip2>", "<tip3>"] }
  },
  "strengths": ["<s1>", "<s2>", "<s3>", "<s4>"],
  "improvements": ["<i1>", "<i2>", "<i3>", "<i4>"],
  "missingKeywords": ["<k1>", "<k2>", "<k3>", "<k4>", "<k5>"],
  "suggestedRoles": ["<r1>", "<r2>", "<r3>", "<r4>"],
  "actionItems": [
    { "priority": "high", "action": "<action>", "impact": "<impact>" },
    { "priority": "high", "action": "<action>", "impact": "<impact>" },
    { "priority": "medium", "action": "<action>", "impact": "<impact>" },
    { "priority": "medium", "action": "<action>", "impact": "<impact>" },
    { "priority": "low", "action": "<action>", "impact": "<impact>" }
  ],
  "industryFit": "<primary industry>",
  "experienceLevel": "<Junior/Mid-Level/Senior/Executive>"
}`;

export async function analyzeResumeFromBuffer(
  buffer: Buffer,
): Promise<ResumeAnalysis> {
  const model = getModel();

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: "application/pdf",
        data: buffer.toString("base64"),
      },
    },
    ANALYSIS_PROMPT,
  ]);

  const text = result.response.text();
  const parsed = JSON.parse(text);
  return validateAIResponse(resumeAnalysisSchema, parsed, "Resume analysis validation failed");
}

// ── Job Description Matching ─────────────────────────────
const JD_MATCH_PROMPT = `You are an expert resume analyst and job matching specialist. 

You will be given a resume (as PDF) and a job description. Analyze how well the resume matches the job description.

Return ONLY valid JSON in this exact structure:
{
  "matchScore": <number 0-100 indicating match percentage>,
  "matchSummary": "<2-3 sentence summary of how well the candidate fits>",
  "matchedSkills": ["<skill1>", "<skill2>", ...],
  "missingSkills": ["<skill1>", "<skill2>", ...],
  "keywordGaps": [
    { "keyword": "<keyword>", "importance": "critical|important|nice-to-have", "suggestion": "<where/how to add this keyword>" }
  ],
  "rewriteSuggestions": [
    { "section": "<section name>", "original": "<current text>", "improved": "<suggested rewrite>", "reason": "<why this is better>" }
  ],
  "overallFit": "Excellent|Strong|Moderate|Weak",
  "experienceAlignment": "<how the experience level aligns with the role requirements>"
}

Be specific and actionable in your suggestions. Focus on the most impactful changes.`;

export async function matchResumeToJD(
  resumeBuffer: Buffer,
  jobDescription: string,
): Promise<JDMatchResult> {
  const model = getModel();

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType: "application/pdf",
        data: resumeBuffer.toString("base64"),
      },
    },
    `${JD_MATCH_PROMPT}\n\n--- JOB DESCRIPTION ---\n${jobDescription}`,
  ]);

  const text = result.response.text();
  const parsed = JSON.parse(text);
  return validateAIResponse(jdMatchSchema, parsed, "JD match validation failed");
}

// ── AI Rewrite Section ───────────────────────────────────
const REWRITE_PROMPT = `You are an expert resume writer who transforms weak resume content into powerful, achievement-focused statements.

You will receive a section of resume text along with its context. Rewrite it to be:
1. More impactful with quantified achievements
2. Better optimized for ATS systems
3. More concise and professional
4. Using strong action verbs

Return ONLY valid JSON:
{
  "rewrittenText": "<the improved version of the text>",
  "changes": ["<change 1 explanation>", "<change 2 explanation>", ...],
  "impactScore": <0-100 estimated improvement>
}`;

export async function rewriteSection(
  sectionText: string,
  sectionLabel: string,
  resumeContext: string,
): Promise<RewriteResult> {
  const model = getModel(0.5);

  const result = await model.generateContent([
    `${REWRITE_PROMPT}\n\n--- SECTION: ${sectionLabel} ---\nText to rewrite:\n${sectionText}\n\n--- RESUME CONTEXT ---\n${resumeContext}`,
  ]);

  const text = result.response.text();
  const parsed = JSON.parse(text);
  return validateAIResponse(rewriteResponseSchema, parsed, "Rewrite validation failed");
}

// ── AI Chat Assistant ────────────────────────────────────
export async function chatAboutResume(
  messages: ChatMessage[],
  analysisContext: string,
): Promise<ChatResponse> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.6,
    },
    systemInstruction: `You are a helpful career coach and resume expert. You have access to the user's resume analysis results. Use this context to provide specific, actionable advice.

When answering:
- Be specific and reference their actual resume data
- Provide actionable steps, not generic advice
- If they ask about improving a section, give concrete examples
- Suggest 2-3 follow-up questions they might want to ask

RESUME ANALYSIS CONTEXT:
${analysisContext}

Return ONLY valid JSON:
{
  "answer": "<your detailed response>",
  "suggestions": ["<follow-up question 1>", "<follow-up question 2>", "<follow-up question 3>"]
}`,
  });

  const chatHistory = messages.map((m) => ({
    role: m.role === "user" ? "user" as const : "model" as const,
    parts: [{ text: m.content }],
  }));

  const lastMessage = chatHistory.pop();
  if (!lastMessage) throw new Error("No messages provided");

  const chat = model.startChat({ history: chatHistory });
  const result = await chat.sendMessage(lastMessage.parts);
  const text = result.response.text();
  const parsed = JSON.parse(text);
  return validateAIResponse(chatResponseSchema, parsed, "Chat validation failed");
}
