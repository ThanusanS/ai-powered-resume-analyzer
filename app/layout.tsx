import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "ResumeAI — Premium AI Resume Analyzer",
  description:
    "AI-powered resume analysis that gives you actionable feedback to land your next role. Analyze, optimize, and perfect your resume in seconds.",
  keywords: ["resume analyzer", "AI resume", "career", "job search", "AI resume review"],
  openGraph: {
    title: "ResumeAI — Premium AI Resume Analyzer",
    description: "Get instant AI feedback on your resume. Score, analyze, and optimize.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-background antialiased">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "hsl(222, 30%, 9%)",
                color: "hsl(210, 40%, 94%)",
                border: "1px solid hsl(220, 20%, 16%)",
                fontFamily: "var(--font-outfit)",
              },
              success: {
                iconTheme: { primary: "hsl(160, 84%, 39%)", secondary: "hsl(222, 30%, 9%)" },
              },
              error: {
                iconTheme: { primary: "hsl(0, 84%, 60%)", secondary: "hsl(222, 30%, 9%)" },
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
