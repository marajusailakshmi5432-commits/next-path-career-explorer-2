// ATS resume scoring logic — generic, role-based, 100-point breakdown:
//   - Role-specific skill keywords scaled to 60 points
//   - Experience section keywords = 10
//   - Education section keywords = 10
//   - Action verbs = 10
//   - Length > 200 words = 10
//
// Matching is normalized (lowercase, punctuation collapsed) with a synonym
// map so any common variation of a skill is counted, and word boundaries so
// "JavaScript" is never counted as "Java" or "C" as a letter inside a word.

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

// Synonym map: canonical skill -> every variation that should count as it.
// Variants are normalized the same way as resume text before matching.
const SYNONYMS: Record<string, string[]> = {
  'html': ['html', 'html5', 'html 5'],
  'css': ['css', 'css3', 'css 3', 'tailwind', 'bootstrap'],
  'javascript': ['javascript', 'js', 'java script', 'ecmascript', 'es6'],
  'git': ['git', 'github', 'gitlab', 'bitbucket', 'version control'],
  'python': ['python', 'python3', 'python 3', 'python programming'],
  'sql': ['sql', 'mysql', 'postgresql', 'sqlite', 'mysql db'],
  'react': ['react', 'reactjs', 'react js', 'react.js', 'react native'],
  'node': ['node', 'nodejs', 'node js', 'node.js', 'nodejs express'],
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

const ROLE_KEYWORDS: Record<ResumeRole, string[]> = {
  Fresher: ['HTML', 'CSS', 'JavaScript', 'Python', 'Java', 'SQL', 'Git', 'C'],
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Git', 'Responsive Design', 'REST API'],
  'Python Developer': ['Python', 'Django', 'Flask', 'SQL', 'Git', 'Pandas', 'Machine Learning', 'REST API'],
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

// Normalize: lowercase, strip punctuation (keeping + so "C++" survives),
// collapse whitespace. Both resume text and synonym variants go through this.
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

// Short terms use word boundaries (\bjava\b won't match "JavaScript"),
// long terms use substring matching (handles multi-word and suffixed forms).
function matchesVariant(normText: string, variant: string): boolean {
  if (variant.length <= 4) {
    return new RegExp(`\\b${escapeRegex(variant)}\\b`).test(normText);
  }
  return normText.includes(variant);
}

function matchesSkill(normText: string, keyword: string): boolean {
  const canonical = keyword.toLowerCase();
  const variants = SYNONYMS[canonical] ?? [canonical];
  return variants.some((v) => matchesVariant(normText, normalize(v)));
}

function hasAnyPattern(normText: string, patterns: string[]): boolean {
  return patterns.some((p) => normText.includes(normalize(p)));
}

function findMatchedPatterns(normText: string, patterns: string[]): string[] {
  return patterns.filter((p) => normText.includes(normalize(p)));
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
  const normText = normalize(trimmed);

  // 1) Role-specific skills: scaled to 60 points
  const skillKeywords = ROLE_KEYWORDS[role];
  const matchedSkills = skillKeywords.filter((kw) => matchesSkill(normText, kw));
  const missingSkills = skillKeywords.filter((kw) => !matchedSkills.includes(kw));
  const skillPoints = Math.round((matchedSkills.length / skillKeywords.length) * 60);

  // 2) Experience keywords: 10 points
  const experiencePoints = hasAnyPattern(normText, EXPERIENCE_PATTERNS) ? 10 : 0;

  // 3) Education keywords: 10 points
  const educationPoints = hasAnyPattern(normText, EDUCATION_PATTERNS) ? 10 : 0;

  // 4) Action verbs: 10 points
  const verbPoints = hasAnyPattern(normText, ACTION_VERBS) ? 10 : 0;

  // 5) Length > 200 words: 10 points
  const lengthPoints = wordCount > 200 ? 10 : 0;

  const score = Math.min(
    100,
    skillPoints + experiencePoints + educationPoints + verbPoints + lengthPoints,
  );

  const tips = generateTips(
    missingSkills,
    experiencePoints > 0,
    educationPoints > 0,
    verbPoints > 0,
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
