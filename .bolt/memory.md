# Project memory

## Product intent & audience

- **NexPath** is a career readiness / role exploration web app with two main features:
  1. Role search: select skills/degree, search any role, see match readiness and learning roadmap.
  2. Company Interview Prep: search any company/hospital, see profile and interview prep material.
- New feature: **Resume upload & scoring** — user uploads a PDF resume; app extracts text and calculates a score.
- Audience: job seekers and career changers exploring roles and preparing for company interviews.

## Brand personality & voice

- Professional, encouraging, practical.
- Career-guidance tone; oriented toward actionable next steps (roadmaps, interview prep, hiring steps).

## Visual design & UX direction

- Navy blue and white primary palette with teal accents (set in Tailwind config).
- Layout: Hero section (degree + skill selection) → Role search → Company Interview Prep → Resume upload/scoring.
- Role search: category tabs (All, Tech, Medical, Non-Tech, Commerce, Arts, Government); animated readiness circle (green/amber/red by skill match %); role detail with 4-Week Roadmap (12 skills) and top 5 interview questions; save roles capability.
- Company prep: search any company/hospital, never "Not Found"; auto-generates full profile (About, salary, founding year, HQ, website; top 8 skills with matched skills highlighted teal; 5 hiring steps as numbered badges; 15 expandable interview questions with sample answers; Download Interview PDF).
- Category tabs for popular companies: IT, Hospitals, Banks, Business, Government; "Add Your Own Company" for pasting questions.
- Resume upload UX: PDF upload is the primary option; a small "PDF not reading? Paste Resume Text here" link below the upload opens a paste-text fallback; debug line shows extracted character count and source ("from PDF" / "from pasted text").
- Lucide React icons throughout (including logos).

## Decisions, constraints & rationale

- Unlimited search in both features: never show "Not Found" — roles and companies auto-created on demand.
- Auto-generated roles include 12 skills: 6 technical, 3 tools, 3 soft skills.
- **PDF extraction**: pinned pdfjs-dist to v3.11.174 (was v6.5, incompatible with the user-specified CDN worker). Worker set via `pdfjsLib.GlobalWorkerOptions.workerSrc` pointing to the cdnjs 3.11.174 worker URL. File read as ArrayBuffer with a fresh copy per attempt.
- **Three-level extraction fallback**: 1) CDN worker pdf.js; 2) locally bundled worker (`?url` import); 3) pdf-lib raw text scan / validation; error shown only if all fail.
- Paste-text scoring path calculates score identically to PDF path.
- `RoleExplorer`, `autoGenerate.ts`, `CompanyPrep.tsx` exist; `App.tsx` wires them together.
- Global conventions (Tailwind, hooks, Lucide, `@/` alias) are defined in `.bolt/prompt` and followed.
- Build (vite-react) passes cleanly after changes.

## Open questions & assumptions

- Persistence mechanism for saved roles / pasted company questions unclear — likely client-side only unless backend added.
- Role/company generation quality depends on `autoGenerate.ts` and `CompanyPrep.tsx` heuristics; no external AI/API integration confirmed.
- Degree field in Hero still present but influence on readiness / roadmap not fully specified.
- Interview PDF generation mechanism and quality not fully specified.
- Resume scoring algorithm details (what text/skills it checks) not yet specified in memory.
- CDN worker dependency means PDF extraction may degrade offline; local worker fallback mitigates but untested.