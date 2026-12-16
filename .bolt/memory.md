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
- Resume flow: single-step (Upload PDF → Get Score), single upload label, on-screen character count. Missing keywords shown in a "Missing Keywords" list with tips — never an error state. Only true parse failure shows "Please try another PDF".
- Lucide React icons throughout (including logos).

## Decisions, constraints & rationale

- Unlimited search in both features: roles and companies auto-created on demand; auto-generated roles include 12 skills (6 technical, 3 tools, 3 soft skills).
- **PDF extraction**: pdfjs-dist pinned to v3.11.174. Worker resolution order: (1) worker file bundled in the app's own `public` folder (primary); (2) CDN worker (cdnjs 3.11.174) backup; (3) pdf-lib raw-text scan last resort. File read as ArrayBuffer with a fresh copy per attempt.
- **Generic ATS matching engine** (rewritten to work for all resumes, nothing user-specific):
  - Normalization: lowercase all text, strip punctuation, collapse extra spaces before matching; "+" preserved so "C++" survives.
  - Synonym map maps variations to canonical skills: html5/html 5→HTML, css3/css 3→CSS, js→JavaScript, github/gitlab/git→Git, python3/python programming→Python, sql/mysql/postgresql→SQL, reactjs/react.js→React, nodejs/node.js→Node, cpp→C++; plus extras (aws/ec2/s3→AWS, ml/tensorflow→ML, tailwind/bootstrap→CSS).
  - Short/ambiguous words matched with `\b` word boundaries (`\bjava\b`, `\bc\b`) so JavaScript ≠ Java and "C" doesn't match inside "Communication".
  - Long words / multi-word phrases use substring matching (e.g., "version control").
- Missing keyword ≠ error: simply listed as Missing; app never crashes or shows "Could not read" for missing keywords.
- **Console debugging**: full extracted resume text logged as `[ATS] Extracted text from PDF` plus character count shown on screen — the debugging surface if keywords still appear missing.
- Root cause of past "missing keywords": CDN worker failure triggered raw-scan fallback producing garbled text (FlowCV PDFs compress text), so most keywords were never found.
- Key files: `RoleExplorer`, `autoGenerate.ts`, `CompanyPrep.tsx`; `App.tsx` wires them together. Conventions (Tailwind, hooks, Lucide, `@/` alias) per `.bolt/prompt`.
- Build (vite-react) passes cleanly; verified with 3 distinct test resumes (fresher: HTML5/CSS3/Python → 60; experienced: React.js/AWS/Docker/GitHub → 60; student: only C + Core Java → 35). Each scored only for skills actually present.

## Open questions & assumptions

- Persistence for saved roles / pasted company questions unclear — likely client-side only unless a backend is added.
- Role/company generation quality depends on heuristics in `autoGenerate.ts` / `CompanyPrep.tsx`; no external AI/API integration confirmed.
- Degree field influence on readiness/roadmap not fully specified.
- Interview PDF generation mechanism and quality not fully specified.
- Resume scoring weights (beyond matched-skill counts) not fully specified.
- pdf-lib raw-scan reliability on varied PDFs remains unverified; bundled worker should mitigate.
- User should re-test with their own PDF (e.g., FlowCV); `[ATS]` console log is the debugging surface.