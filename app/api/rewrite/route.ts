import { NextRequest, NextResponse } from "next/server";
import { rewriteSection } from "@/lib/gemini";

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
    const { sectionText, sectionLabel, resumeContext } = body;

    if (!sectionText || typeof sectionText !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid sectionText" },
        { status: 400 },
      );
    }

    if (!sectionLabel || typeof sectionLabel !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid sectionLabel" },
        { status: 400 },
      );
    }

    if (!resumeContext || typeof resumeContext !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid resumeContext" },
        { status: 400 },
      );
    }

    const result = await rewriteSection(
      sectionText,
      sectionLabel,
      resumeContext,
    );

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("Rewrite error:", err);
    const message =
      err instanceof Error ? err.message : "Section rewrite failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
