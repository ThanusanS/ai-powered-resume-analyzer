# AI Powered Resume Analyzer 🚀

An AI-powered resume analysis platform built with **Next.js 14**, **Google Gemini 2.5 Flash**, and **Appwrite**. Upload your PDF resume and get instant, comprehensive feedback with scores, actionable insights, and AI-powered rewriting.

## ✨ Features

### Core Analysis
- **6-Dimension Scoring** — ATS Compatibility, Content Quality, Formatting, Impact & Achievements, Keywords Optimization, Skills Assessment
- **Overall Score (0-100)** — Animated score ring with color-coded rating
- **Radar & Bar Charts** — Visual representation of all score dimensions via Recharts
- **Action Items** — Priority-tagged (high/medium/low) with expected impact
- **Strengths & Weaknesses** — Detailed lists with specific observations
- **Missing Keywords** — Keywords you should add for better ATS performance
- **Suggested Roles** — Best-fit job roles based on your resume content

### AI-Powered Features
- **🎯 Job Description Matching** — Paste a job description to get a match score, skill gap analysis, keyword gaps, and tailored rewrite suggestions
- **✍️ AI Resume Rewriting** — Click "Rewrite with AI" on any section scoring below 85 to get improved text with change explanations and impact scores
- **🤖 AI Chat Assistant** — Floating chat widget for follow-up questions about your analysis with context-aware responses and suggested questions
- **📄 PDF Report Export** — Download a beautifully formatted PDF report of your full analysis

### Security & Quality
- **Zod Schema Validation** — All Gemini AI responses are validated with Zod schemas for production reliability
- **Rate Limiting** — In-memory rate limiting (10 req/IP/hour) on all API endpoints
- **Type-Safe** — Full TypeScript with proper error types (no `any`)
- **Authentication** — Email/password + Google OAuth via Appwrite
- **Delete & Re-analyze** — Delete resumes with hover trash icon in dashboard

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18, TypeScript |
| AI | Google Gemini 2.5 Flash |
| Backend/Auth | Appwrite Cloud |
| Styling | Tailwind CSS 3.4 |
| Animations | Framer Motion |
| Charts | Recharts |
| Validation | Zod |
| PDF Export | jsPDF |
| Icons | Lucide React |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- An [Appwrite](https://appwrite.io) account
- A [Google AI Studio](https://aistudio.google.com) API key

### Setup

1. Clone the repository:
```bash
git clone <your-repo-url>
cd resume-analyzer
```

2. Install dependencies:
```bash
npm install
```

3. Run the Appwrite setup script:
```bash
npm run setup
```
This will prompt for your Appwrite endpoint, project ID, and API key, then create the required database, collections, and storage bucket.

4. Add your Gemini API key to `.env.local`:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

5. Enable Google OAuth in your Appwrite console (optional)

6. Start the development server:
```bash
npm run dev
```

## 📁 Project Structure

```
resume-analyzer/
├── app/
│   ├── page.tsx                         # Marketing landing page
│   ├── layout.tsx                       # Root layout
│   ├── (auth)/
│   │   ├── login/page.tsx               # Login page
│   │   └── register/page.tsx            # Registration page
│   ├── (dashboard)/
│   │   ├── dashboard/page.tsx           # Dashboard with resume list
│   │   └── analysis/[id]/page.tsx       # Analysis results page
│   └── api/
│       ├── analyze/route.ts             # Resume analysis endpoint
│       ├── match-jd/route.ts            # Job description matching
│       ├── rewrite/route.ts             # AI section rewriting
│       ├── chat/route.ts                # AI chat assistant
│       └── delete-resume/route.ts       # Resume deletion
├── components/
│   ├── Navbar.tsx                       # Responsive navbar
│   ├── ResumeUploader.tsx               # Drag & drop PDF upload
│   ├── ScoreRing.tsx                    # Animated SVG score ring
│   ├── SectionScore.tsx                 # Expandable section score card
│   ├── JobDescriptionMatcher.tsx        # JD matching interface
│   ├── RewriteButton.tsx                # AI rewrite with modal
│   ├── ChatAssistant.tsx                # Floating chat widget
│   └── ExportPDF.tsx                    # PDF report generator
├── lib/
│   ├── gemini.ts                        # Gemini AI functions
│   ├── schemas.ts                       # Zod validation schemas
│   ├── types.ts                         # TypeScript interfaces
│   ├── appwrite.ts                      # Client-side Appwrite SDK
│   ├── appwrite-server.ts               # Server-side Appwrite SDK
│   └── utils.ts                         # Utility functions
├── context/
│   └── AuthContext.tsx                  # Authentication state
└── scripts/
    └── setup-appwrite.ts               # Appwrite provisioning
```

## 📋 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze a resume PDF |
| POST | `/api/match-jd` | Match resume against a job description |
| POST | `/api/rewrite` | AI rewrite of a resume section |
| POST | `/api/chat` | Chat with AI about your resume |
| DELETE | `/api/delete-resume` | Delete a resume and its analysis |

## 🔒 Security Notes

- Never commit `.env.local` to version control
- All API endpoints include rate limiting
- Resume ownership is verified server-side before operations
- AI responses are validated with Zod schemas
