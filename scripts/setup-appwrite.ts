/**
 * ResumeAI — Appwrite One-Command Setup
 *
 * Usage: npm run setup
 *
 * Creates:
 *  - Database: resume_analyzer_db
 *  - Collections: resumes, analyses
 *  - Attributes & indexes on each collection
 *  - Storage bucket: resume_files
 *  - Writes resource IDs to .env.local
 */

import { Client, Databases, Storage, Permission, Role, IndexType } from "node-appwrite";
import * as fs from "fs";
import * as path from "path";
import * as readline from "readline";

// ─── Helpers ────────────────────────────────────────────────

function prompt(q: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => rl.question(q, (a) => { rl.close(); res(a.trim()); }));
}

async function tryCreate<T>(label: string, fn: () => Promise<T>): Promise<T | null> {
  try {
    const result = await fn();
    console.log(`  ✓ ${label}`);
    return result;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("already exists") || msg.includes("conflict") || msg.includes("409")) {
      console.log(`  ⚠ ${label} (already exists, skipping)`);
      return null;
    }
    throw err;
  }
}

// ─── Main setup ─────────────────────────────────────────────

async function main() {
  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║      ResumeAI — Appwrite Setup           ║");
  console.log("╚══════════════════════════════════════════╝\n");

  // Load existing .env.local if present
  const envPath = path.join(process.cwd(), ".env.local");
  let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf-8") : "";

  function getEnv(key: string): string {
    const match = envContent.match(new RegExp(`^${key}=(.+)$`, "m"));
    return match ? match[1].trim() : "";
  }

  // Gather credentials
  let endpoint = getEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT") || "https://cloud.appwrite.io/v1";
  let projectId = getEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID");
  let apiKey = getEnv("APPWRITE_API_KEY");

  if (!projectId) projectId = await prompt("Appwrite Project ID: ");
  if (!apiKey) apiKey = await prompt("Appwrite API Key (with full permissions): ");

  console.log(`\nConnecting to ${endpoint}…`);

  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  const databases = new Databases(client);
  const storage = new Storage(client);

  const DB_ID = "resume_analyzer_db";
  const RESUMES_COLL = "resumes";
  const ANALYSES_COLL = "analyses";
  const BUCKET_ID = "resume_files";

  // ─── Database ───────────────────────────────────────────────
  console.log("\n📦 Creating database…");
  await tryCreate("Database: resume_analyzer_db", () =>
    databases.create(DB_ID, "Resume Analyzer DB")
  );

  // ─── Resumes collection ─────────────────────────────────────
  console.log("\n📋 Creating resumes collection…");
  await tryCreate("Collection: resumes", () =>
    databases.createCollection(
      DB_ID, RESUMES_COLL, "Resumes",
      [Permission.create(Role.users()), Permission.read(Role.users()), Permission.update(Role.users())]
    )
  );

  const resumeAttrs = [
    () => databases.createStringAttribute(DB_ID, RESUMES_COLL, "userId", 36, true),
    () => databases.createStringAttribute(DB_ID, RESUMES_COLL, "fileName", 255, true),
    () => databases.createStringAttribute(DB_ID, RESUMES_COLL, "fileId", 36, true),
    () => databases.createIntegerAttribute(DB_ID, RESUMES_COLL, "fileSize", true),
    () => databases.createEnumAttribute(DB_ID, RESUMES_COLL, "status", ["processing", "completed", "failed"], false, "processing"),
    () => databases.createStringAttribute(DB_ID, RESUMES_COLL, "analysisId", 36, false),
  ];

  const resumeAttrLabels = ["userId", "fileName", "fileId", "fileSize", "status", "analysisId"];

  console.log("\n  Adding attributes to resumes…");
  for (let i = 0; i < resumeAttrs.length; i++) {
    await tryCreate(`Attribute: ${resumeAttrLabels[i]}`, resumeAttrs[i]);
  }

  // Wait for attributes to be ready
  await new Promise((r) => setTimeout(r, 2500));

  console.log("\n  Adding indexes to resumes…");
  await tryCreate("Index: userId on resumes", () =>
    databases.createIndex(DB_ID, RESUMES_COLL, "idx_userId", IndexType.Key, ["userId"])
  );

  // ─── Analyses collection ────────────────────────────────────
  console.log("\n📊 Creating analyses collection…");
  await tryCreate("Collection: analyses", () =>
    databases.createCollection(
      DB_ID, ANALYSES_COLL, "Analyses",
      [Permission.create(Role.users()), Permission.read(Role.users())]
    )
  );

  console.log("\n  Adding attributes to analyses…");
  await tryCreate("Attribute: resumeId", () =>
    databases.createStringAttribute(DB_ID, ANALYSES_COLL, "resumeId", 36, true)
  );
  await tryCreate("Attribute: userId", () =>
    databases.createStringAttribute(DB_ID, ANALYSES_COLL, "userId", 36, true)
  );
  await tryCreate("Attribute: data (JSON)", () =>
    databases.createStringAttribute(DB_ID, ANALYSES_COLL, "data", 65535, true)
  );

  await new Promise((r) => setTimeout(r, 2500));

  await tryCreate("Index: userId on analyses", () =>
    databases.createIndex(DB_ID, ANALYSES_COLL, "idx_userId", IndexType.Key, ["userId"])
  );
  await tryCreate("Index: resumeId on analyses", () =>
    databases.createIndex(DB_ID, ANALYSES_COLL, "idx_resumeId", IndexType.Key, ["resumeId"])
  );

  // ─── Storage bucket ─────────────────────────────────────────
  console.log("\n🗂  Creating storage bucket…");
  await tryCreate("Bucket: resume_files", () =>
    storage.createBucket(
      BUCKET_ID, "Resume Files",
      [Permission.create(Role.users()), Permission.read(Role.users()), Permission.delete(Role.users())],
      false, false, 5 * 1024 * 1024, // 5 MB
      ["application/pdf"]
    )
  );

  // ─── Write .env.local ───────────────────────────────────────
  console.log("\n⚙️  Writing .env.local…");

  function setEnvVar(content: string, key: string, value: string): string {
    const regex = new RegExp(`^${key}=.*$`, "m");
    if (regex.test(content)) return content.replace(regex, `${key}=${value}`);
    return content + `\n${key}=${value}`;
  }

  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_ENDPOINT", endpoint);
  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_PROJECT_ID", projectId);
  envContent = setEnvVar(envContent, "APPWRITE_API_KEY", apiKey);
  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_DATABASE_ID", DB_ID);
  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_RESUMES_COLLECTION_ID", RESUMES_COLL);
  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_ANALYSES_COLLECTION_ID", ANALYSES_COLL);
  envContent = setEnvVar(envContent, "NEXT_PUBLIC_APPWRITE_STORAGE_BUCKET_ID", BUCKET_ID);

  if (!envContent.includes("NEXT_PUBLIC_APP_URL")) {
    envContent += "\nNEXT_PUBLIC_APP_URL=http://localhost:3000";
  }

  if (!envContent.includes("GEMINI_API_KEY")) {
    envContent += "\nGEMINI_API_KEY=your_gemini_api_key_here";
    console.log("  ⚠  Don't forget to add your GEMINI_API_KEY to .env.local");
  }

  fs.writeFileSync(envPath, envContent.trim() + "\n", "utf-8");
  console.log("  ✓ .env.local written");

  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║  ✅  Setup complete!                      ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log("║  Next steps:                             ║");
  console.log("║  1. Add GEMINI_API_KEY to .env.local     ║");
  console.log("║  2. Enable Google OAuth in Appwrite      ║");
  console.log("║     Console → Auth → OAuth2              ║");
  console.log("║  3. Run: npm run dev                     ║");
  console.log("╚══════════════════════════════════════════╝\n");
}

main().catch((err) => {
  console.error("\n❌ Setup failed:", err.message || err);
  process.exit(1);
});
