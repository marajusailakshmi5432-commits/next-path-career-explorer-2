# Project memory

## Product intent & audience

- **NexPath** is a career readiness / role exploration web app with two main features:
  1. Role search: select skills/degree, search any role, see match readiness and learning roadmap.
  2. Company Interview Prep: search any company/hospital, see profile and interview prep material.
- **Resume upload & scoring**: user uploads a PDF resume; app extracts text and calculates a score. PDF upload is the **only** option — user explicitly removed all paste-text fallbacks. UX is deliberately minimal: Upload PDF → Get Score.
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
- Resume upload UX: single-step flow (Upload PDF → Get Score). No paste link, paste box, or paste-related logic exists. Debug line shows "Extracted N characters from PDF". On failure, clear error message "Please try another PDF".
- Lucide React icons throughout (including logos).

## Decisions, constraints & rationale

- Unlimited search in both features: never show "Not Found" — roles and companies auto-created on demand.
- Auto-generated roles include 12 skills: 6 technical, 3 tools, 3 soft skills.
- **PDF extraction**: pdfjs-dist pinned to v3.11.174, matching the CDN worker exactly. Worker set via `pdfjsLib.GlobalWorkerOptions.workerSrc` = cdnjs 3.11.174 worker URL. File read as ArrayBuffer with a fresh copy per attempt.
- **Two-path extraction**: 1) CDN worker pdf.js; 2) pdf-lib raw text scan fallback (no worker dependency). Error message shown only if both fail.
- **Paste-text path fully removed** per user decision — PDF is the sole input method; simple UX prioritized over fallback flexibility.
- A previously broken local worker import (`?url`) caused build/runtime errors and was removed entirely; CDN worker is the only worker mechanism.
- `RoleExplorer`, `autoGenerate.ts`, `CompanyPrep.tsx` exist; `App.tsx` wires them together.
- Global conventions (Tailwind, hooks, Lucide, `@/` alias) are defined in `.bolt/prompt` and followed.
- Build (vite-react) passes cleanly after changes.

## Open questions & assumptions

- Persistence mechanism for saved roles / pasted company questions unclear — likely client-side only unless backend added.
- Role/company generation quality depends on `autoGenerate.ts` and `CompanyPrep.tsx` heuristics; no external AI/API integration confirmed.
- Degree field in Hero still present but influence on readiness / roadmap not fully specified.
- Interview PDF generation mechanism and quality not fully specified.
- Resume scoring algorithm details (what text/skills it checks) not yet specified in memory.
- **PDF flow untested in real browser**: user must verify with a FlowCV text-based PDF; if extraction fails, exact error message needed for debugging.
- CDN worker dependency means PDF extraction may degrade offline; pdf-lib raw-scan fallback mitigates but its reliability on varied PDFs is unverified.