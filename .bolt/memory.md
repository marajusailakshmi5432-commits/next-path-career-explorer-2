# Project memory

## Product intent & audience

- **NexPath** is a career readiness / role exploration web app with two main features:
  1. Role search: select skills/degree, search any role, see match readiness and learning roadmap.
  2. Company Interview Prep: search any company/hospital, see profile and interview prep material.
- **Resume upload & ATS scoring**: user uploads a PDF resume; app extracts full text and scores against role skills. PDF is the **only** input method — paste-text fallbacks fully removed. UX is minimal: Upload PDF → Get Score.
- Audience: job seekers and career changers exploring roles and preparing for interviews.

## Brand personality & voice

- Professional, encouraging, practical; career-guidance tone oriented toward actionable next steps (roadmaps, interview prep, hiring steps).

## Visual design & UX direction

- Navy blue and white palette with teal accents (Tailwind config).
- Flow: Hero (degree + skill selection) → Role search → Company Interview Prep → Resume upload/scoring.
- Role search: category tabs (All, Tech, Medical, Non-Tech, Commerce, Arts, Government); animated readiness circle (green/amber/red by match %); 4-Week Roadmap (12 skills); top 5 interview questions; save roles capability.
- Company prep: search any company/hospital, never "Not Found"; auto-generated profile (About, salary, founding year, HQ, website; top 8 skills with matched highlighted teal; 5 hiring steps as numbered badges; 15 expandable interview questions with sample answers; Download Interview PDF). Popular-company tabs: IT, Hospitals, Banks, Business, Government; "Add Your Own Company".
- Resume flow: single-step (Upload PDF → Get Score), single upload label, on-screen character count, clear error "Please try another PDF" only after all extraction paths fail.
- Lucide React icons throughout (including logos).

## Decisions, constraints & rationale

- Unlimited search in both features: roles and companies auto-created on demand; auto-generated roles include 12 skills (6 technical, 3 tools, 3 soft skills).
- **PDF extraction**: pdfjs-dist pinned to v3.11.174. Worker resolution order: (1) worker file bundled in the app's own `public` folder (primary, no network dependency); (2) CDN worker (cdnjs 3.11.174) as backup; (3) pdf-lib raw-text scan as last resort. A local `?url` worker import previously broke builds and was removed; file read as ArrayBuffer with a fresh copy per attempt.
- **Keyword matching is case-insensitive whole-word regex**, applied to the full extracted text:
  - Aliases: GitHub/GitLab count as "Git"; CSS3→CSS; python3→Python; MYSQL→SQL.
  - Single-letter skills (e.g., "C") match only as a standalone word — previously "C" matched inside words like "Communication", skewing scores.
- **Console debugging**: full extracted resume text logged as `[ATS] Extracted text from PDF` plus character count shown on screen.
- Root cause of past "missing keywords": CDN worker failure triggered raw-scan fallback that produced garbled partial text (FlowCV PDFs compress text), so most keywords were never found.
- Key files: `RoleExplorer`, `autoGenerate.ts`, `CompanyPrep.tsx`; `App.tsx` wires them together. Conventions (Tailwind, hooks, Lucide, `@/` alias) per `.bolt/prompt`.
- Build (vite-react) passes cleanly; matching verified via alias-aware tests (GitHub→Git, CSS3→CSS, python3→Python, MYSQL→SQL all match).

## Open questions & assumptions

- Persistence for saved roles / pasted company questions unclear — likely client-side only unless a backend is added.
- Role/company generation quality depends on heuristics in `autoGenerate.ts` / `CompanyPrep.tsx`; no external AI/API integration confirmed.
- Degree field influence on readiness/roadmap not fully specified.
- Interview PDF generation mechanism and quality not fully specified.
- Resume scoring algorithm details beyond skill keyword matching (weights, sections checked) not fully specified.
- Bundled worker should remove the offline degradation risk, but pdf-lib raw-scan reliability on varied PDFs remains unverified.
- User should re-test with a FlowCV PDF; if keywords still show missing, the `[ATS]` console log is the debugging surface.