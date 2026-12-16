// Honest ATS resume scoring — 100 marks across five real checks, not just
// keyword matching:
//   A) Skills match vs role requirement ............ 30
//   B) Projects quality (existence + description) .. 30
//   C) Education / qualification fit ............... 15
//   D) Experience / certifications ................. 15
//   E) Resume format (contact, length, extras) ..... 10
// A keyword-stuffed resume with no projects caps far below 100.

export interface ScoreBreakdown {
  skills: { earned: number; max: number; note: string };
  projects: { earned: number; max: number; note: string };
  education: { earned: number; max: number; note: string };
  experience: { earned: number; max: number; note: string };
  format: { earned: number; max: number; note: string };
}

export interface ATSResult {
  score: number;
  breakdown: ScoreBreakdown;
  matchedKeywords: string[];
  missingKeywords: string[];
  tips: string[];
  charCount: number;
  roleName: string;
}

export const ROLE_OPTIONS = [
  'Fresher',
  'Frontend Developer',
  'Python Developer',
] as const;

export type ResumeRole = (typeof ROLE_OPTIONS)[number];

const SYNONYMS: Record<string, string[]> = {
  'html': ['html', 'html5', 'html 5'],
  'css': ['css', 'css3', 'css 3', 'tailwind', 'bootstrap'],
  'javascript': ['javascript', 'js', 'java script', 'ecmascript', 'es6'],
  'git': ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
  'python': ['python', 'python3', 'python 3', 'python programming'],
  'sql': ['sql', 'mysql', 'postgresql', 'sqlite'],
  'react': ['react', 'reactjs', 'react js', 'react.js', 'react native'],
  'node': ['node', 'nodejs', 'node js', 'node.js'],
  'c++': ['c++', 'cpp', 'c plus plus'],
  'java': ['java', 'core java', 'java8', 'java 8'],
  'c': ['c', 'c language', 'c programming'],
  'typescript': ['typescript', 'ts'],
  'aws': ['aws', 'amazon web services', 'ec2', 's3', 'lambda'],
  'docker': ['docker', 'containers', 'containerization'],
  'machine learning': ['machine learning', 'ml', 'scikit-learn', 'sklearn', 'tensorflow'],
  'django': ['django', 'django rest framework', 'drf'],
  'flask': ['flask', 'flask-restful'],
  'pandas': ['pandas', 'pandas dataframe', 'numpy'],
  'rest api': ['rest api', 'rest', 'rest apis', 'api integration', 'api development'],
  'responsive design': ['responsive design', 'responsive', 'mobile first', 'media queries'],
  'communication': ['communication', 'communication skills', 'verbal communication', 'written communication'],
};

// Skills each role's job description would require.
const ROLE_SKILL_REQUIREMENTS: Record<ResumeRole, string[]> = {
  Fresher: ['HTML', 'CSS', 'JavaScript', 'Python', 'Java', 'SQL', 'Git', 'C'],
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git', 'Responsive Design', 'REST API'],
  'Python Developer': ['Python', 'Django', 'Flask', 'SQL', 'Git', 'Pandas', 'Machine Learning', 'REST API'],
};

const EXPERIENCE_PATTERNS = [
  'internship', 'intern at', 'work experience', 'professional experience',
  'work history', 'employment history', 'worked at', 'certification',
  'certified', 'certificate', 'training program', 'apprenticeship',
];

// Degree keywords by education level — used for education-fit scoring.
const DEGREE_EDUCATION_SIGNALS: Record<ResumeRole, string[][]> = {
  Fresher: [
    ['b.sc', 'bsc', 'btech', 'b.tech', 'bca', 'bcom', 'b.com', 'bba', 'ba ', 'graduation', 'degree'],
    ['university', 'college', 'institution'],
  ],
  'Frontend Developer': [
    ['b.tech', 'btech', 'b.e', 'computer science', 'cse', 'it', 'information technology', 'b.sc computer', 'mca'],
    ['university', 'college'],
  ],
  'Python Developer': [
    ['b.tech', 'btech', 'b.sc', 'bsc', 'mca', 'computer science', 'cse'],
    ['university', 'college'],
  ],
};

const ACTION_VERBS = [
  'achieved', 'built', 'created', 'designed', 'developed', 'implemented',
  'improved', 'led', 'managed', 'launched', 'optimized', 'delivered',
  'analyzed', 'established', 'coordinated', 'streamlined', 'increased',
  'reduced', 'spearheaded', 'automated',
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesVariant(normText: string, variant: string): boolean {
  const v = normalize(variant);
  if (v.length <= 4) return new RegExp(`\\b${escapeRegex(v)}\\b`).test(normText);
  return normText.includes(v);
}

function matchesSkill(normText: string, keyword: string): boolean {
  const canonical = keyword.toLowerCase();
  const variants = SYNONYMS[canonical] ?? [canonical];
  return variants.some((v) => matchesVariant(normText, v));
}

function hasAnyPattern(normText: string, patterns: string[]): boolean {
  return patterns.some((p) => normText.includes(normalize(p)));
}

// ─── Section detection ─────────────────────────────────────

function findSection(text: string, headings: string[]): string | null {
  const normText = normalize(text);
  for (const h of headings) {
    const idx = normText.indexOf(normalize(h));
    if (idx !== -1) return normText.slice(idx);
  }
  return null;
}

function countProjects(text: string): { count: number; wordsPerProject: number[] } {
  const section = findSection(text, ['projects', 'project work', 'academic projects', 'personal projects']);
  if (!section) return { count: 0, wordsPerProject: [] };

  const body = section.slice(0, 1500);
  // Projects are commonly numbered or bulleted ("1.", "Project 1:", "-", "•")
  const entries = body
    .split(/(?=(?:^|\s)(?:project\s*\d|project\s*[a-z]:|\d+\.|\u2022|(?:^|\n)\s*-\s))/i)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 8);

  const unique = entries.length > 0 ? entries : [body];
  const wordsPerProject = unique.map((p) => p.split(/\s+/).length).slice(0, 5);
  const count = Math.max(unique.length, 1);
  return { count: body.split(/\s+/).length > 15 ? count : 0, wordsPerProject };
}

function checkContactInfo(text: string): { phone: boolean; email: boolean; linkedin: boolean } {
  return {
    phone: /(\+?\d[\d\s-]{8,}\d)/.test(text) || /\bcontact\b/i.test(text.slice(0, 400)),
    email: /[\w.+-]+@[\w-]+\.[\w.]+/.test(text),
    linkedin: /linkedin\.com|github\.com/i.test(text),
  };
}

function hasPhotoOrImageMention(text: string): boolean {
  return /\b(photo|photograph|picture|passport size)\b/i.test(text);
}

// ─── Tips ──────────────────────────────────────────────────

function generateTips(b: ScoreBreakdown, missingSkills: string[]): string[] {
  const tips: string[] = [];

  const missing = missingSkills.slice(0, 5);
  if (missing.length > 0) {
    tips.push(`Add the required skills you're missing: ${missing.join(', ')}. Recruiters scan for these exact terms.`);
  }
  if (b.projects.earned < 30) {
    tips.push('Add or expand your Projects section. For each project describe: the tech stack used, what you built, and the result or impact (aim for 40+ words per project).');
  }
  if (b.education.earned < 15) {
    tips.push('List your qualification clearly (e.g., "B.Sc Computer Science, Delhi University, 2025") so it matches the job requirement.');
  }
  if (b.experience.earned < 15) {
    tips.push('Add an internship, work experience entry, or certification (e.g., "Intern at X", "Certified in Y") — this is worth 15% of your score.');
  }
  if (b.format.earned < 10) {
    tips.push('Improve formatting: include phone, email and LinkedIn/GitHub links, keep the resume to 1-2 pages, and remove any photo mention.');
  }
  if (tips.length === 0) {
    tips.push('Great resume — tailor it for each application by mirroring keywords from the specific job description.');
  }
  return tips.slice(0, 3);
}

// ─── Main scoring ──────────────────────────────────────────

export function analyzeResume(text: string, role: ResumeRole): ATSResult {
  const trimmed = text.trim();
  const charCount = trimmed.length;
  const normText = normalize(trimmed);
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  // A) SKILLS MATCH — 30 marks, proportional to required skills found.
  const requiredSkills = ROLE_SKILL_REQUIREMENTS[role];
  const matchedSkills = requiredSkills.filter((kw) => matchesSkill(normText, kw));
  const missingSkills = requiredSkills.filter((kw) => !matchedSkills.includes(kw));
  const skillsEarned = Math.round((matchedSkills.length / requiredSkills.length) * 30);

  // B) PROJECTS QUALITY — 30 marks: 0 projects = 0, 1 = up to 15, 2+ = up to 30.
  const { count: projectCount, wordsPerProject } = countProjects(trimmed);
  let projectsEarned = 0;
  let projectsNote = 'No Projects section found';
  if (projectCount >= 2) {
    projectsEarned = 18;
    projectsNote = `${projectCount} projects found`;
    // Description quality: average words per project
    const avgWords = wordsPerProject.reduce((a, b) => a + b, 0) / wordsPerProject.length;
    if (avgWords >= 40) {
      projectsEarned = 30;
      projectsNote += ' with detailed descriptions (stack + build + result)';
    } else if (avgWords >= 20) {
      projectsEarned = 24;
      projectsNote += ' with moderate descriptions — add tech stack and results for full marks';
    } else {
      projectsNote += ' but descriptions are too short — explain what you built and how';
    }
  } else if (projectCount === 1) {
    projectsEarned = 8;
    const words = wordsPerProject[0] ?? 0;
    if (words >= 40) projectsEarned = 15;
    else if (words >= 20) projectsEarned = 12;
    projectsNote = `1 project found${words >= 20 ? ' — add a second project for full marks' : ' but description is too short'}`;
  }

  // C) EDUCATION FIT — 15 marks: relevant degree field + institution.
  const eduSignals = DEGREE_EDUCATION_SIGNALS[role];
  const hasRelevantDegree = eduSignals[0].some((s) => normText.includes(normalize(s)));
  const hasInstitution = eduSignals[1].some((s) => normText.includes(normalize(s)));
  const educationEarned = hasRelevantDegree ? (hasInstitution ? 15 : 12) : hasInstitution ? 8 : 0;

  // D) EXPERIENCE / CERTIFICATIONS — 15 marks, binary.
  const hasExperience = hasAnyPattern(normText, EXPERIENCE_PATTERNS);
  const experienceEarned = hasExperience ? 15 : 0;

  // E) FORMAT — 10 marks: contact 5, reasonable length 3, clean extras 2.
  const contact = checkContactInfo(trimmed);
  const contactCount = [contact.phone, contact.email, contact.linkedin].filter(Boolean).length;
  const contactEarned = contactCount >= 3 ? 5 : contactCount === 2 ? 3 : contactCount === 1 ? 2 : 0;
  const lengthOk = wordCount >= 150 && wordCount <= 800;
  const lengthEarned = lengthOk ? 3 : wordCount > 0 ? 1 : 0;
  const cleanEarned = hasPhotoOrImageMention(trimmed) ? 0 : 2;
  const formatEarned = contactEarned + lengthEarned + cleanEarned;

  const breakdown: ScoreBreakdown = {
    skills: {
      earned: skillsEarned,
      max: 30,
      note: `${matchedSkills.length} of ${requiredSkills.length} required skills found`,
    },
    projects: { earned: projectsEarned, max: 30, note: projectsNote },
    education: {
      earned: educationEarned,
      max: 15,
      note: hasRelevantDegree ? 'Relevant qualification found' : 'No relevant qualification detected',
    },
    experience: {
      earned: experienceEarned,
      max: 15,
      note: hasExperience ? 'Internship / certification found' : 'No internship or certification found',
    },
    format: {
      earned: formatEarned,
      max: 10,
      note: `Contact ${contactCount}/3 (phone, email, LinkedIn), length ${wordCount} words`,
    },
  };

  const score = Math.min(
    100,
    skillsEarned + projectsEarned + educationEarned + experienceEarned + formatEarned,
  );

  return {
    score,
    breakdown,
    matchedKeywords: matchedSkills,
    missingKeywords: missingSkills,
    tips: generateTips(breakdown, missingSkills),
    charCount,
    roleName: role,
  };
}
