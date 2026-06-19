"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, X, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";
import { storage, databases, DB_ID, RESUMES_COLLECTION, STORAGE_BUCKET } from "@/lib/appwrite";
import { ID, Permission, Role } from "appwrite";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

type UploadState = "idle" | "uploading" | "analyzing" | "done" | "error";

export default function ResumeUploader() {
  const { user } = useAuth();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const onDrop = useCallback((accepted: File[]) => {
    if (accepted[0]) {
      setFile(accepted[0]);
      setUploadState("idle");
      setErrorMsg("");
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
    onDropRejected: (rejections) => {
      const err = rejections[0]?.errors[0];
      if (err?.code === "file-too-large") toast.error("File must be under 5MB");
      else if (err?.code === "file-invalid-type") toast.error("Only PDF files are supported");
    },
  });

  async function handleAnalyze() {
    if (!file || !user) return;

    try {
      setUploadState("uploading");
      setProgress(20);

      // Upload file to Appwrite Storage
      const fileDoc = await storage.createFile(
        STORAGE_BUCKET,
        ID.unique(),
        file,
        [Permission.read(Role.user(user.$id)), Permission.delete(Role.user(user.$id))]
      );

      setProgress(50);

      // Create resume document
      const resumeDoc = await databases.createDocument(
        DB_ID,
        RESUMES_COLLECTION,
        ID.unique(),
        {
          userId: user.$id,
          fileName: file.name,
          fileId: fileDoc.$id,
          fileSize: file.size,
          status: "processing",
        },
        [Permission.read(Role.user(user.$id)), Permission.write(Role.user(user.$id))]
      );

      setProgress(70);
      setUploadState("analyzing");

      // Call analyze API
      const formData = new FormData();
      formData.append("file", file);
      formData.append("resumeId", resumeDoc.$id);
      formData.append("userId", user.$id);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "Analysis failed");
      }

      const { analysisId } = await response.json();
      setProgress(100);
      setUploadState("done");

      setTimeout(() => {
        router.push(`/analysis/${analysisId}`);
      }, 800);
    } catch (err: unknown) {
      setUploadState("error");
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong");
      toast.error("Analysis failed. Please try again.");
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={cn(
          "relative border-2 border-dashed rounded-2xl p-6 sm:p-10 cursor-pointer transition-all duration-300",
          isDragActive
            ? "border-primary bg-primary/5 scale-[1.01]"
            : file
            ? "border-primary/40 bg-primary/5"
            : "border-border hover:border-primary/40 hover:bg-secondary/50"
        )}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {file ? (
            <motion.div
              key="file"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-foreground truncate">{file.name}</p>
                <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); setUploadState("idle"); }}
                className="p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4 text-center"
            >
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center transition-colors",
                isDragActive ? "bg-primary/20" : "bg-secondary"
              )}>
                <Upload className={cn("w-8 h-8 transition-colors", isDragActive ? "text-primary" : "text-muted-foreground")} />
              </div>
              <div>
                <p className="font-semibold text-foreground mb-1">
                  {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
                </p>
                <p className="text-sm text-muted-foreground">
                  or <span className="text-primary">browse files</span> · PDF up to 5MB
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      <AnimatePresence>
        {(uploadState === "uploading" || uploadState === "analyzing") && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-2">
                <Loader2 className="w-3 h-3 animate-spin" />
                {uploadState === "uploading" ? "Uploading resume…" : "Analyzing resume with AI…"}
              </span>
              <span className="text-primary font-mono">{progress}%</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        )}

        {uploadState === "done" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 text-emerald-400 justify-center py-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span className="font-medium">Analysis complete! Redirecting…</span>
          </motion.div>
        )}

        {uploadState === "error" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 text-red-400 bg-red-400/10 rounded-lg px-4 py-3"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm">{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analyze button */}
      <button
        onClick={handleAnalyze}
        disabled={!file || uploadState === "uploading" || uploadState === "analyzing" || uploadState === "done"}
        className="btn-primary w-full text-base py-4 relative overflow-hidden"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {uploadState === "uploading" || uploadState === "analyzing" ? (
            <><Loader2 className="w-4 h-4 animate-spin" /> Processing…</>
          ) : (
            <><span>✦</span> Analyze my resume</>
          )}
        </span>
      </button>

      <p className="text-center text-xs text-muted-foreground">
        Your resume is processed securely and never stored beyond 30 days
      </p>
    </div>
  );
}
