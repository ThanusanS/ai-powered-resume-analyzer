import { NextRequest, NextResponse } from "next/server";
import {
  createAdminClient,
  DB_ID,
  RESUMES_COLLECTION,
  ANALYSES_COLLECTION,
  STORAGE_BUCKET,
} from "@/lib/appwrite-server";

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
export async function DELETE(req: NextRequest) {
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
    const { resumeId, fileId, analysisId, userId } = body;

    if (!resumeId || typeof resumeId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid resumeId" },
        { status: 400 },
      );
    }

    if (!fileId || typeof fileId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid fileId" },
        { status: 400 },
      );
    }

    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid userId" },
        { status: 400 },
      );
    }

    const { databases, storage } = createAdminClient();

    // Verify that the resume belongs to the requesting user
    const resumeDoc = await databases.getDocument(
      DB_ID,
      RESUMES_COLLECTION,
      resumeId,
    );

    if (resumeDoc.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized: resume does not belong to user" },
        { status: 403 },
      );
    }

    // Delete the file from storage
    try {
      await storage.deleteFile(STORAGE_BUCKET, fileId);
    } catch (err) {
      console.warn("Failed to delete storage file (may already be gone):", err);
    }

    // Delete the analysis document if it exists
    if (analysisId && typeof analysisId === "string") {
      try {
        await databases.deleteDocument(DB_ID, ANALYSES_COLLECTION, analysisId);
      } catch (err) {
        console.warn(
          "Failed to delete analysis document (may already be gone):",
          err,
        );
      }
    }

    // Delete the resume document
    await databases.deleteDocument(DB_ID, RESUMES_COLLECTION, resumeId);

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error("Delete resume error:", err);
    const message =
      err instanceof Error ? err.message : "Failed to delete resume";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
