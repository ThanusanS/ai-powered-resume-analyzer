import { NextRequest, NextResponse } from "next/server";
import {
  createAdminClient,
  DB_ID,
  RESUMES_COLLECTION,
  ANALYSES_COLLECTION,
} from "@/lib/appwrite-server";
import { analyzeResumeFromBuffer } from "@/lib/gemini";
import { ID, Permission, Role } from "node-appwrite";

// ── In-memory rate limiter ────────────────────────────
const RATE_LIMIT_MAX = 10; // max requests per window
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(ip) ?? [];

  // Keep only timestamps within the current window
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

  let resumeId: string | null = null;

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    resumeId = formData.get("resumeId") as string;
    const userId = formData.get("userId") as string;

    if (!file || !resumeId || !userId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const { databases } = createAdminClient();
    const buffer = Buffer.from(await file.arrayBuffer());

    const analysisData = await analyzeResumeFromBuffer(buffer);

    const analysisDoc = await databases.createDocument(
      DB_ID,
      ANALYSES_COLLECTION,
      ID.unique(),
      { resumeId, userId, data: JSON.stringify(analysisData) },
      [
        Permission.read(Role.user(userId)),
        Permission.delete(Role.user(userId)),
      ],
    );

    await databases.updateDocument(DB_ID, RESUMES_COLLECTION, resumeId, {
      status: "completed",
      analysisId: analysisDoc.$id,
    });

    return NextResponse.json({ analysisId: analysisDoc.$id });
  } catch (err: unknown) {
    console.error("Analysis error:", err);
    if (resumeId) {
      try {
        const { databases } = createAdminClient();
        await databases.updateDocument(DB_ID, RESUMES_COLLECTION, resumeId, {
          status: "failed",
        });
      } catch {
        /* ignore */
      }
    }
    const message = err instanceof Error ? err.message : "Analysis failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export const maxDuration = 60;
