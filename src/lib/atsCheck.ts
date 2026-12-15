// ATS resume scoring logic — role-based, 100-point breakdown:
//   - Role-specific skill keywords scaled to 60 points
//   - Experience section keywords = 10
//   - Education section keywords = 10
//   - Action verbs = 10
//   - Length > 200 words = 10
// Matching is case-insensitive with aliases (e.g. "GitHub" counts as "Git").

export interface ATSResult {
  score: number;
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

// Each keyword can have aliases — a resume containing any alias counts
// as the keyword itself (e.g. "GitHub" or "GitLab" count as "Git").
const ROLE_KEYWORDS: Record<ResumeRole, { keyword: string; aliases: string[] }[]> = {
  Fresher: [
    { keyword: 'HTML', aliases: ['html5'] },
    { keyword: 'CSS', aliases: ['css3'] },
    { keyword: 'JavaScript', aliases: ['js', 'java script', 'ecmascript'] },
    { keyword: 'Python', aliases: ['python3'] },
    { keyword: 'Java', aliases: ['core java', 'java8'] },
    { keyword: 'SQL', aliases: ['mysql', 'postgresql', 'sqlite'] },
    { keyword: 'Git', aliases: ['github', 'gitlab', 'bitbucket', 'version control'] },
    { keyword: 'C', aliases: ['c language', 'c programming'] },
  ],
  'Frontend Developer': [
    { keyword: 'HTML', aliases: ['html5'] },
    { keyword: 'CSS', aliases: ['css3', 'tailwind', 'bootstrap'] },
    { keyword: 'JavaScript', aliases: ['js', 'ecmascript', 'es6'] },
    { keyword: 'React', aliases: ['react.js', 'reactjs'] },
    { keyword: 'TypeScript', aliases: ['ts'] },
    { keyword: 'Git', aliases: ['github', 'gitlab', 'bitbucket', 'version control'] },
    { keyword: 'Responsive Design', aliases: ['responsive', 'mobile-first', 'media queries'] },
    { keyword: 'REST API', aliases: ['rest', 'rest apis', 'api integration'] },
  ],
  'Python Developer': [
    { keyword: 'Python', aliases: ['python3'] },
    { keyword: 'Django', aliases: ['django rest framework', 'drf'] },
    { keyword: 'Flask', aliases: ['flask-restful'] },
    { keyword: 'SQL', aliases: ['mysql', 'postgresql', 'sqlite'] },
    { keyword: 'Git', aliases: ['github', 'gitlab', 'bitbucket', 'version control'] },
    { keyword: 'Pandas', aliases: ['pandas dataframe'] },
    { keyword: 'Machine Learning', aliases: ['ml', 'scikit-learn', 'sklearn'] },
    { keyword: 'REST API', aliases: ['rest', 'rest apis', 'api integration'] },
  ],
};

const EXPERIENCE_PATTERNS = [
  'experience', 'work history', 'employment', 'professional experience',
  'intern', 'worked at', 'responsible for', 'managed', 'developed',
];

const EDUCATION_PATTERNS = [
  'education', 'degree', 'university', 'college', 'academic',
  'bachelor', 'master', 'phd', 'diploma', 'certification',
];

const ACTION_VERBS = [
  'achieved', 'built', 'created', 'designed', 'developed', 'implemented',
  'improved', 'led', 'managed', 'launched', 'optimized', 'delivered',
  'analyzed', 'established', 'coordinated', 'streamlined', 'increased',
  'reduced', 'spearheaded', 'automated',
];

// Case-insensitive whole-word match: "GitHub" matches \bGitHub\b but
// "C" does not match inside "Communication".
function matchesTerm(text: string, term: string): boolean {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
}

function hasAnyMatch(text: string, terms: string[]): boolean {
  return terms.some((t) => matchesTerm(text, t));
}

function findMatches(text: string, patterns: string[]): string[] {
  return patterns.filter((p) => matchesTerm(text, p));
}

function generateTips(
  missingSkills: string[],
  hasExperience: boolean,
  hasEducation: boolean,
  hasActionVerbs: boolean,
  wordCount: number,
): string[] {
  const tips: string[] = [];

  const topMissing = missingSkills.slice(0, 5);
  if (topMissing.length > 0) {
    tips.push(
      `Add relevant technical keywords for your target role. Consider including: ${topMissing.join(', ')}. ATS systems scan for these terms to rank your resume.`,
    );
  }

  if (!hasExperience) {
    tips.push(
      'Add a clear "Experience" or "Work History" section with job titles, company names, and dates. Use phrases like "responsible for" or "developed" to describe what you did.',
    );
  }

  if (!hasEducation) {
    tips.push(
      'Include an "Education" section listing your degree, university/college name, and graduation year. ATS parsers look for words like "degree", "university", or "bachelor".',
    );
  }

  if (!hasActionVerbs) {
    tips.push(
      'Start bullet points with strong action verbs like "Developed", "Managed", "Improved", or "Delivered". This signals impact and leadership to both ATS and recruiters.',
    );
  }

  if (wordCount < 200) {
    tips.push(
      'Your resume seems short. Aim for 300-500 words with specific achievements and measurable results (e.g., "Improved efficiency by 20%") rather than vague duty lists.',
    );
  }

  if (tips.length < 3) {
    tips.push(
      'Tailor your resume for each job application by matching keywords from the job description. Use exact phrases from the posting to improve your ATS score.',
    );
  }

  return tips.slice(0, 3);
}

export function analyzeResume(text: string, role: ResumeRole): ATSResult {
  const trimmed = text.trim();
  const charCount = trimmed.length;
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;

  // 1) Role-specific skills: scaled to 60 points
  const skillDefs = ROLE_KEYWORDS[role];
  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];
  for (const { keyword, aliases } of skillDefs) {
    if (hasAnyMatch(trimmed, [keyword, ...aliases])) {
      matchedSkills.push(keyword);
    } else {
      missingSkills.push(keyword);
    }
  }
  const skillPoints = Math.round((matchedSkills.length / skillDefs.length) * 60);

  // 2) Experience keywords: 10 points
  const matchedExperience = findMatches(trimmed, EXPERIENCE_PATTERNS);
  const experiencePoints = matchedExperience.length > 0 ? 10 : 0;

  // 3) Education keywords: 10 points
  const matchedEducation = findMatches(trimmed, EDUCATION_PATTERNS);
  const educationPoints = matchedEducation.length > 0 ? 10 : 0;

  // 4) Action verbs: 10 points
  const matchedVerbs = findMatches(trimmed, ACTION_VERBS);
  const verbPoints = matchedVerbs.length > 0 ? 10 : 0;

  // 5) Length > 200 words: 10 points
  const lengthPoints = wordCount > 200 ? 10 : 0;

  const score = Math.min(100, skillPoints + experiencePoints + educationPoints + verbPoints + lengthPoints);

  const tips = generateTips(
    missingSkills,
    matchedExperience.length > 0,
    matchedEducation.length > 0,
    matchedVerbs.length > 0,
    wordCount,
  );

  return {
    score,
    matchedKeywords: matchedSkills,
    missingKeywords: missingSkills,
    tips,
    charCount,
    roleName: role,
  };
}
