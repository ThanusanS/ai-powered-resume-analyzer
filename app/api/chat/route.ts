import { NextRequest, NextResponse } from "next/server";
import { chatAboutResume } from "@/lib/gemini";
import type { ChatMessage } from "@/lib/types";

// ── In-memory rate limiter ────────────────────────────
const RATE_LIMIT_MAX = 10;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) ?? [];
  const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (valid.length >= RATE_LIMIT_MAX) {
    rateLimitMap.set(ip, valid);
    return true;
  }

  valid.push(now);
  rateLimitMap.set(ip, valid);
  return false;
}

// ── Helpers ───────────────────────────────────────────
function isValidMessages(messages: unknown): messages is ChatMessage[] {
  if (!Array.isArray(messages) || messages.length === 0) return false;
  return messages.every(
    (m) =>
      typeof m === "object" &&
      m !== null &&
      (m.role === "user" || m.role === "assistant") &&
      typeof m.content === "string" &&
      m.content.length > 0,
  );
}

// ── Route handler ─────────────────────────────────────
export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 },
    );
  }

  try {
    const body = await req.json();
    const { messages, analysisContext } = body;

    if (!isValidMessages(messages)) {
      return NextResponse.json(
        {
          error:
            "Invalid messages array. Each message must have a role ('user' | 'assistant') and non-empty content.",
        },
        { status: 400 },
      );
    }

    if (!analysisContext || typeof analysisContext !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid analysisContext" },
        { status: 400 },
      );
    }

    const result = await chatAboutResume(messages, analysisContext);

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Chat error:", err);
    const message =
      err instanceof Error ? err.message : "Chat request failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
