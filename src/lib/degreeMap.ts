// Degree -> career mapping: skills, jobs (with salary + match %), and 10
// interview questions per degree family. Custom degrees resolve to the
// closest family or fall back to a general profile.

export interface JobCard {
  role: string;
  salary: string;
  skills: string[];
  match: number;
}

export interface DegreeProfile {
  skills: string[];
  jobs: JobCard[];
  questions: string[];
}

const PROFILES: Record<string, DegreeProfile> = {
  'B.Sc Computer Science': {
    skills: ['Python', 'SQL', 'HTML', 'CSS', 'JavaScript', 'Git'],
    jobs: [
      { role: 'Frontend Developer', salary: '₹3.5-6 LPA', skills: ['HTML', 'CSS', 'JavaScript', 'React'], match: 88 },
      { role: 'Backend Developer', salary: '₹4-7 LPA', skills: ['Python', 'SQL', 'REST API'], match: 82 },
      { role: 'QA Tester', salary: '₹3-5 LPA', skills: ['Testing', 'SQL', 'Attention to Detail'], match: 78 },
      { role: 'Support Engineer', salary: '₹2.5-4.5 LPA', skills: ['Communication', 'SQL', 'Troubleshooting'], match: 74 },
      { role: 'Data Analyst', salary: '₹4-6.5 LPA', skills: ['Python', 'SQL', 'Excel'], match: 72 },
      { role: 'Web Developer', salary: '₹3-5.5 LPA', skills: ['HTML', 'CSS', 'JavaScript'], match: 85 },
      { role: 'Technical Associate', salary: '₹3-5 LPA', skills: ['SQL', 'Excel', 'Communication'], match: 70 },
    ],
    questions: [
      'What is OOPs? Explain the four pillars with examples.',
      'Explain your final year project — what problem did it solve?',
      'What is the difference between C and Python?',
      'What is a database? Write a query to fetch the top 5 rows.',
      'Explain HTML semantics and why they matter.',
      'What is the difference between == and === in JavaScript?',
      'What are arrays and linked lists? When would you use each?',
      'Explain what an API is, like I have never heard of it.',
      'How would you debug a program that crashes on startup?',
      'Where do you see yourself in 3 years as a developer?',
    ],
  },
  'B.Sc': {
    skills: ['Python', 'SQL', 'HTML', 'CSS', 'JavaScript', 'Git'],
    jobs: [
      { role: 'Data Analyst', salary: '₹4-6.5 LPA', skills: ['Python', 'SQL', 'Excel'], match: 80 },
      { role: 'Lab Technician', salary: '₹2.5-4 LPA', skills: ['Subject Knowledge', 'Documentation'], match: 75 },
      { role: 'Web Developer', salary: '₹3-5.5 LPA', skills: ['HTML', 'CSS', 'JavaScript'], match: 72 },
      { role: 'QA Tester', salary: '₹3-5 LPA', skills: ['Testing', 'SQL'], match: 70 },
      { role: 'Support Engineer', salary: '₹2.5-4.5 LPA', skills: ['Communication', 'Troubleshooting'], match: 68 },
      { role: 'Research Assistant', salary: '₹3-4.5 LPA', skills: ['Subject Knowledge', 'Data Analysis'], match: 66 },
    ],
    questions: [
      'Why did you choose B.Sc and what do you enjoy most about it?',
      'Explain the scientific method and how you applied it in a project.',
      'What is OOPs? Explain with a real-world example.',
      'Describe a lab experiment or project where results surprised you.',
      'What data analysis tools have you used?',
      'How comfortable are you with statistics? Explain mean vs median.',
      'What is SQL? Write a query to count records in a table.',
      'Explain a concept from your subject to a non-technical person.',
      'How do you keep your scientific/technical knowledge up to date?',
      'What skills are you actively learning right now?',
    ],
  },
  'B.Tech': {
    skills: ['Java', 'DSA', 'React', 'DBMS', 'Python', 'Git'],
    jobs: [
      { role: 'Software Engineer', salary: '₹4.5-12 LPA', skills: ['Java', 'DSA', 'DBMS'], match: 90 },
      { role: 'Frontend Developer', salary: '₹4-8 LPA', skills: ['React', 'JavaScript', 'CSS'], match: 84 },
      { role: 'Backend Developer', salary: '₹5-10 LPA', skills: ['Python', 'SQL', 'REST API'], match: 82 },
      { role: 'DevOps Engineer', salary: '₹5-9 LPA', skills: ['Docker', 'AWS', 'Linux'], match: 74 },
      { role: 'Data Analyst', salary: '₹4-7 LPA', skills: ['Python', 'SQL', 'Excel'], match: 72 },
      { role: 'QA Automation Engineer', salary: '₹4-7 LPA', skills: ['Python', 'Testing', 'Selenium'], match: 70 },
      { role: 'Cloud Engineer', salary: '₹5-9 LPA', skills: ['AWS', 'Linux', 'Networking'], match: 68 },
      { role: 'Full Stack Developer', salary: '₹4.5-9 LPA', skills: ['React', 'Node', 'SQL'], match: 80 },
    ],
    questions: [
      'Explain your final year project — architecture, stack, and your role.',
      'What are time and space complexity? Analyze a sorting algorithm.',
      'What is normalization in DBMS? Explain 1NF to 3NF.',
      'Explain OOP concepts with examples from a project you built.',
      'Difference between process and thread? What is deadlock?',
      'How does the internet work — from URL to page render?',
      'What is version control? Describe your Git workflow.',
      'Solve: reverse a linked list. Walk through your approach.',
      'What is REST? Design an API for a library system.',
      'Tell me about a hard technical bug you fixed and how.',
    ],
  },
  'B.Com': {
    skills: ['Tally', 'Excel', 'GST', 'Accounting', 'Financial Analysis', 'Auditing'],
    jobs: [
      { role: 'Accountant', salary: '₹2.5-5 LPA', skills: ['Tally', 'GST', 'Accounting'], match: 92 },
      { role: 'Banking Associate', salary: '₹3-5.5 LPA', skills: ['Banking', 'Communication', 'Excel'], match: 84 },
      { role: 'Accounts Executive', salary: '₹2.5-4.5 LPA', skills: ['Tally', 'Accounting', 'Excel'], match: 88 },
      { role: 'Tax Consultant', salary: '₹3.5-6 LPA', skills: ['GST', 'Income Tax', 'Accounting'], match: 76 },
      { role: 'Audit Assistant', salary: '₹2.8-5 LPA', skills: ['Auditing', 'Excel', 'Accounting'], match: 78 },
      { role: 'Financial Analyst', salary: '₹4-7 LPA', skills: ['Financial Analysis', 'Excel', 'SQL'], match: 70 },
      { role: 'Billing Executive', salary: '₹2.2-4 LPA', skills: ['Tally', 'Excel', 'GST'], match: 74 },
      { role: 'Bank Clerk (IBPS)', salary: '₹3-4.5 LPA', skills: ['Aptitude', 'Banking', 'Reasoning'], match: 72 },
    ],
    questions: [
      'What is GST? How does it affect a small business?',
      'What is a Balance Sheet? Explain its main components.',
      'Explain the difference between profit and cash flow.',
      'What accounting software have you used (e.g., Tally)? Describe a task you did.',
      'What are the golden rules of accounting?',
      'Explain debit and credit with a simple transaction example.',
      'What is a trial balance and why is it prepared?',
      'How would you handle a discrepancy in the books?',
      'What is working capital? Why does it matter?',
      'Why do you want to build a career in accounting/finance?',
    ],
  },
  BBA: {
    skills: ['Communication', 'Excel', 'Marketing', 'Leadership', 'Business Analysis'],
    jobs: [
      { role: 'Management Trainee', salary: '₹3-5.5 LPA', skills: ['Communication', 'Leadership'], match: 88 },
      { role: 'Sales Executive', salary: '₹2.5-5 LPA', skills: ['Communication', 'Negotiation'], match: 84 },
      { role: 'Marketing Associate', salary: '₹3-5.5 LPA', skills: ['Marketing', 'SEO', 'Communication'], match: 78 },
      { role: 'HR Assistant', salary: '₹2.5-4.5 LPA', skills: ['Communication', 'Organization'], match: 74 },
      { role: 'Business Analyst', salary: '₹4-7 LPA', skills: ['Excel', 'Business Analysis', 'SQL'], match: 70 },
      { role: 'Operations Executive', salary: '₹3-5 LPA', skills: ['Operations', 'Excel', 'Coordination'], match: 72 },
      { role: 'Digital Marketing Associate', salary: '₹3-5 LPA', skills: ['SEO', 'Social Media', 'Analytics'], match: 74 },
    ],
    questions: [
      'Walk me through a marketing campaign you would design for a new product.',
      'What is the 4Ps of marketing? Apply them to a real brand.',
      'Explain a SWOT analysis with an example.',
      'How would you handle an underperforming team member?',
      'What is market segmentation and why does it matter?',
      'Describe a time you persuaded someone — how did you do it?',
      'What KPIs would you track for an online store?',
      'Difference between leadership and management?',
      'How do you prioritize when everything is urgent?',
      'Where do you see yourself: sales, marketing, HR, or operations — and why?',
    ],
  },
  BCA: {
    skills: ['Python', 'SQL', 'HTML', 'CSS', 'JavaScript', 'Java', 'Git'],
    jobs: [
      { role: 'Web Developer', salary: '₹3-5.5 LPA', skills: ['HTML', 'CSS', 'JavaScript'], match: 88 },
      { role: 'Frontend Developer', salary: '₹3.5-6.5 LPA', skills: ['React', 'JavaScript', 'CSS'], match: 82 },
      { role: 'Backend Developer', salary: '₹4-7 LPA', skills: ['Python', 'SQL'], match: 80 },
      { role: 'Software Tester', salary: '₹3-5 LPA', skills: ['Testing', 'SQL'], match: 76 },
      { role: 'Technical Support Engineer', salary: '₹2.5-4.5 LPA', skills: ['Troubleshooting', 'Communication'], match: 74 },
      { role: 'Data Analyst', salary: '₹4-6.5 LPA', skills: ['Python', 'SQL', 'Excel'], match: 72 },
      { role: 'App Developer (Junior)', salary: '₹3.5-6 LPA', skills: ['Java', 'OOPs'], match: 75 },
    ],
    questions: [
      'What is OOPs? Explain inheritance with a code example.',
      'Describe a project you built during BCA — stack and challenges.',
      'Difference between SQL and NoSQL databases?',
      'What is the DOM? How does JavaScript interact with it?',
      'Explain SDLC phases.',
      'What is normalization? Why avoid duplicate data?',
      'How do you approach learning a new programming language?',
      'What are arrays vs objects? When do you use each?',
      'Explain HTTP methods (GET, POST, PUT, DELETE).',
      'What do you want to specialize in — frontend, backend, or data?',
    ],
  },
  BA: {
    skills: ['Communication', 'Content Writing', 'English', 'Research', 'MS Excel'],
    jobs: [
      { role: 'Content Writer', salary: '₹2.5-5 LPA', skills: ['Content Writing', 'SEO'], match: 86 },
      { role: 'HR Executive', salary: '₹3-5 LPA', skills: ['Communication', 'People Skills'], match: 78 },
      { role: 'Customer Success Associate', salary: '₹3-4.5 LPA', skills: ['Communication', 'Empathy'], match: 80 },
      { role: 'Digital Marketing Associate', salary: '₹3-5 LPA', skills: ['SEO', 'Social Media'], match: 74 },
      { role: 'Public Relations Assistant', salary: '₹2.8-4.8 LPA', skills: ['Writing', 'Media Relations'], match: 72 },
      { role: 'Sales Executive', salary: '₹2.5-5 LPA', skills: ['Communication', 'Negotiation'], match: 76 },
      { role: 'Teacher / Trainer (after B.Ed)', salary: '₹2.5-4.5 LPA', skills: ['Subject Knowledge', 'Communication'], match: 70 },
    ],
    questions: [
      'Why did you choose BA and what did you specialize in?',
      'Describe a piece of writing you are proud of and why.',
      'How do you structure a persuasive essay or article?',
      'How would you explain a complex idea simply?',
      'What books or media do you consume to improve your language?',
      'Describe a time you managed a deadline across multiple tasks.',
      'How comfortable are you with public speaking?',
      'How would you research a topic you know nothing about?',
      'What is your approach to editing your own work?',
      'Why should we hire an arts graduate for this role?',
    ],
  },
  MBA: {
    skills: ['Leadership', 'Business Analysis', 'Excel', 'Financial Analysis', 'Marketing Strategy'],
    jobs: [
      { role: 'Business Analyst', salary: '₹6-12 LPA', skills: ['Business Analysis', 'Excel', 'SQL'], match: 88 },
      { role: 'Product Manager', salary: '₹8-18 LPA', skills: ['Strategy', 'Communication', 'Analytics'], match: 80 },
      { role: 'Marketing Manager', salary: '₹7-14 LPA', skills: ['Marketing Strategy', 'Analytics'], match: 82 },
      { role: 'HR Manager', salary: '₹6-12 LPA', skills: ['People Management', 'Communication'], match: 76 },
      { role: 'Operations Manager', salary: '₹7-13 LPA', skills: ['Operations', 'Process Design'], match: 78 },
      { role: 'Management Consultant', salary: '₹9-20 LPA', skills: ['Analysis', 'Presentations'], match: 74 },
      { role: 'Financial Analyst', salary: '₹6-11 LPA', skills: ['Financial Analysis', 'Excel'], match: 76 },
    ],
    questions: [
      'Walk me through a business case you analyzed — what did you recommend?',
      'How would you price a new product entering a crowded market?',
      'Explain a framework you use for decision-making (e.g., SWOT, Porter).',
      'Describe a time you led a team through a conflict.',
      'What unit economics matter for a SaaS startup?',
      'How do you prioritize a product roadmap with limited resources?',
      'Tell me about a data-driven decision you made. What changed?',
      'How would you turn around a declining product line?',
      'What is your leadership style? Give an example.',
      'Where do you want to be 5 years after this MBA?',
    ],
  },
  MCA: {
    skills: ['Java', 'Python', 'SQL', 'DSA', 'React', 'DBMS', 'Git'],
    jobs: [
      { role: 'Software Developer', salary: '₹5-10 LPA', skills: ['Java', 'DSA', 'SQL'], match: 90 },
      { role: 'Backend Developer', salary: '₹5.5-11 LPA', skills: ['Python', 'SQL', 'REST API'], match: 86 },
      { role: 'Full Stack Developer', salary: '₹5-10 LPA', skills: ['React', 'Node', 'SQL'], match: 84 },
      { role: 'Data Engineer', salary: '₹6-12 LPA', skills: ['Python', 'SQL', 'ETL'], match: 78 },
      { role: 'Cloud Application Engineer', salary: '₹6-11 LPA', skills: ['AWS', 'Docker'], match: 74 },
      { role: 'Data Scientist (Junior)', salary: '₹6-12 LPA', skills: ['Python', 'ML', 'Pandas'], match: 72 },
      { role: 'DevOps Engineer', salary: '₹6-11 LPA', skills: ['Docker', 'AWS', 'Linux'], match: 72 },
    ],
    questions: [
      'Explain your MCA project end to end — design decisions included.',
      'Explain normalization and indexing in DBMS.',
      'What design patterns have you used? Explain one deeply.',
      'Solve: find a loop in a linked list. Optimize it.',
      'Difference between REST and GraphQL?',
      'How does authentication work in a web app (JWT, sessions)?',
      'What is the CAP theorem?',
      'Describe your approach to writing testable code.',
      'How do you review someone else\u2019s code?',
      'Backend, data, or cloud — which track and why?',
    ],
  },
};

// Custom / uncommon degrees resolve to the closest family, else general.
const GENERAL_PROFILE: DegreeProfile = {
  skills: ['Communication', 'MS Excel', 'Problem Solving', 'Time Management', 'English'],
  jobs: [
    { role: 'Customer Support Associate', salary: '₹2.5-4.5 LPA', skills: ['Communication', 'Empathy'], match: 75 },
    { role: 'Sales Executive', salary: '₹2.5-5 LPA', skills: ['Communication', 'Negotiation'], match: 72 },
    { role: 'Data Entry / Back Office', salary: '₹2-3.5 LPA', skills: ['MS Excel', 'Typing'], match: 70 },
    { role: 'Operations Executive', salary: '₹3-5 LPA', skills: ['Coordination', 'Excel'], match: 68 },
    { role: 'Digital Marketing Associate', salary: '₹3-5 LPA', skills: ['SEO', 'Social Media'], match: 66 },
    { role: 'Delivery Associate (EdTech)', salary: '₹2.8-4.5 LPA', skills: ['English', 'Communication'], match: 65 },
  ],
  questions: [
    'Tell me about yourself and your educational background.',
    'What are your biggest strengths for this role?',
    'Describe a challenge you overcame during your studies.',
    'Why do you want to work in this industry?',
    'How do you handle tight deadlines?',
    'Describe a time you worked in a team.',
    'What do you know about our company?',
    'Where do you see yourself in 3 years?',
    'How do you learn new skills quickly?',
    'Do you have any questions for us?',
  ],
};

// Maps a normalized degree name to a profile key in PROFILES.
const FAMILY_MAP: { pattern: string; key: string }[] = [
  { pattern: 'bsccomputerscience', key: 'B.Sc Computer Science' },
  { pattern: 'computerscience', key: 'B.Sc Computer Science' },
  { pattern: 'bsccs', key: 'B.Sc Computer Science' },
  { pattern: 'btech', key: 'B.Tech' },
  { pattern: 'btechcse', key: 'B.Tech' },
  { pattern: 'cse', key: 'B.Tech' },
  { pattern: 'bcom', key: 'B.Com' },
  { pattern: 'bba', key: 'BBA' },
  { pattern: 'bca', key: 'BCA' },
  { pattern: 'mba', key: 'MBA' },
  { pattern: 'mca', key: 'MCA' },
  { pattern: 'bsc', key: 'B.Sc' },
  { pattern: 'msc', key: 'B.Sc' },
  { pattern: 'mtech', key: 'B.Tech' },
  { pattern: 'ba', key: 'BA' },
];

export function getDegreeProfile(degreeName: string): DegreeProfile {
  const norm = degreeName.toLowerCase().replace(/[.\s-/]/g, '');

  // Direct key hit first.
  if (PROFILES[degreeName]) return PROFILES[degreeName];
  for (const key of Object.keys(PROFILES)) {
    if (norm === key.toLowerCase().replace(/[.\s-/]/g, '')) return PROFILES[key];
  }

  // Closest family via pattern match (longest patterns first).
  const sorted = [...FAMILY_MAP].sort((a, b) => b.pattern.length - a.pattern.length);
  for (const { pattern, key } of sorted) {
    if (norm.includes(pattern)) return PROFILES[key];
  }

  return GENERAL_PROFILE;
}

const RECENT_QUAL_KEY = 'nexpath_recent_qualifications';

export function getRecentQualifications(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_QUAL_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as string[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveRecentQualification(name: string): string[] {
  const updated = [name, ...getRecentQualifications().filter((d) => d !== name)].slice(0, 5);
  try {
    localStorage.setItem(RECENT_QUAL_KEY, JSON.stringify(updated));
  } catch {
    // storage unavailable — recents just won't persist
  }
  return updated;
}
