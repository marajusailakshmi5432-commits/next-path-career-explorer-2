# Project memory

## Product intent & audience

- **NexPath / Placement Skill Compass**: career readiness app with (1) Role search (skills/degree → match readiness + roadmap), (2) Company Interview Prep, (3) Resume upload & ATS-style scoring, (4) Qualification Compass (instant skills/jobs/interview prep per degree).
- Audience: job seekers and career changers, incl. students with varied degrees (B.Sc, B.Tech, B.Com, BBA, BCA, BA, MBA, MCA).

## Brand personality & voice

- Professional, encouraging, practical; honest/transparent tone — scoring deliberately shows *why* a score is low (visible breakdown), not inflated.

## Visual design & UX direction

- Navy/white palette, teal accents. Flow: Hero (degree + skills) → Role search → Company Prep → Resume upload/scoring; Qualification Compass section appears instantly below degree search.
- Resume flow: Upload PDF → Get Score, single step; score shown with per-category progress bars (Skills/Projects/Education/Experience/Format) and included in downloaded PDF report.
- Qualification Compass: (A) degree-specific required skills, (B) 6–8 job cards (role, salary, skills, match %), (C) 10 degree-specific interview questions. "Last Searched" chips (last 5) restore full view on click.
- Missing keywords list with tips — never an error state; only true parse failure shows "Please try another PDF". Lucide icons throughout.

## Decisions, constraints & rationale

- **Honest 100-point resume scoring** (replaced pure keyword matching):
  - Skills Match 30: proportional (5 of 8 skills = ~19/30).
  - Projects 30: descriptions counted, not titles; 0→0, 1→≤15, 2+→≤30; <20 words penalized; detailed (tech stack + build + result, ~40+ words) → full.
  - Education 15: qualification relevance (B.Com for IT job scores low).
  - Experience/Certs 15: internship/certificate → 15 else 0.
  - Format 10: contact info (phone/email/LinkedIn) 5, length 3, no photo mention 2.
- Keyword-only resume with no projects scored 51 (test verified); must stay <65, never 100. Keywords-only resume no longer passes.
- **PDF extraction**: pdfjs-dist pinned v3.11.174; worker resolution: bundled `public` worker → CDN (cdnjs) → pdf-lib raw-scan fallback. ArrayBuffer with fresh copy per attempt. `[ATS] Extracted text from PDF` console log + on-screen char count = debugging surface.
- ATS matching: lowercase/punctuation normalization, synonym map (html5→HTML, reactjs→React, cpp→C++, etc.), `\b` boundaries for short/ambiguous words ("C" ≠ "Communication"), substring for long phrases.
- **Degree profiles**: mapping for B.Sc (incl. B.Sc CS variant), B.Tech, B.Com, BBA, BCA, BA, MBA, MCA — each with distinct skills/jobs/questions (B.Com → Tally/Excel/GST/Accounting, no Python; verified). Custom degrees map to closest family; unknown → general profile.
- Unlimited role/company search with auto-generated content (roles: 12 skills; companies: profile, 8 skills, 5 hiring steps, 15 Q&As, PDF download).
- Key files: `RoleExplorer`, `autoGenerate.ts`, `CompanyPrep.tsx`, qualification compass module; `App.tsx` wires together. Conventions (Tailwind, hooks, Lucide, `@/` alias) per `.bolt/prompt`.
- Build passes; verified test cases: keywords-only resume 51/100; strong resume 88/100; B.Com vs B.Tech profile differentiation.

## Open questions & assumptions

- Persistence (saved roles, search history, scores) likely client-side only; no backend confirmed.
- Degree→job/skill mappings are heuristic, not from external data/AI API.
- Resume scoring sub-weights (e.g., spelling checks, page-length detection on extracted text) partially implemented; photo check inferred from text only.
- pdf-lib raw-scan reliability on compressed PDFs (FlowCV) unverified; bundled worker mitigates.
- User should re-test with their own PDF; `[ATS]` console log is the debugging surface.
- Interview PDF generation mechanism not fully specified.