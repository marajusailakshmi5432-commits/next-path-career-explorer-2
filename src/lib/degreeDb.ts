// Degree database + fuzzy, case/dot-insensitive search.
// Normalization: lowercase, strip dots/spaces/hyphens so "B.Sc", "b sc",
// "btech" all resolve the same way. Matching is prefix/token/partial based,
// never exact-only. Custom degrees are always allowed.

export interface DegreeEntry {
  name: string;
  category: string;
}

export const DEGREE_DATABASE: DegreeEntry[] = [
  // B.Sc branches
  { name: 'B.Sc Computer Science', category: 'B.Sc' },
  { name: 'B.Sc Maths', category: 'B.Sc' },
  { name: 'B.Sc Physics', category: 'B.Sc' },
  { name: 'B.Sc Chemistry', category: 'B.Sc' },
  { name: 'B.Sc Statistics', category: 'B.Sc' },
  // B.Tech branches
  { name: 'B.Tech CSE', category: 'B.Tech' },
  { name: 'B.Tech ECE', category: 'B.Tech' },
  { name: 'B.Tech EEE', category: 'B.Tech' },
  { name: 'B.Tech Mechanical', category: 'B.Tech' },
  { name: 'B.Tech Civil', category: 'B.Tech' },
  // B.Com branches
  { name: 'B.Com General', category: 'B.Com' },
  { name: 'B.Com Computers', category: 'B.Com' },
  { name: 'B.Com Honours', category: 'B.Com' },
  // Other undergraduate
  { name: 'BBA', category: 'Business' },
  { name: 'BCA', category: 'Computers' },
  { name: 'BA', category: 'Arts' },
  { name: 'B.Pharmacy', category: 'Pharmacy' },
  // Postgraduate
  { name: 'MBA', category: 'Business' },
  { name: 'MCA', category: 'Computers' },
  { name: 'M.Sc', category: 'Science' },
  { name: 'M.Tech', category: 'Engineering' },
  // Earlier education
  { name: 'Diploma', category: 'Diploma' },
  { name: 'Intermediate', category: '12th' },
  { name: 'SSC', category: '10th' },
];

// Synonym map: typed form -> canonical degree name.
const SYNONYMS: Record<string, string> = {
  bsc: 'B.Sc',
  bscs: 'B.Sc Computer Science',
  btech: 'B.Tech',
  bte: 'B.Tech',
  be: 'B.Tech',
  bcom: 'B.Com',
  bca: 'BCA',
  mca: 'MCA',
  mba: 'MBA',
  msc: 'M.Sc',
  mtech: 'M.Tech',
  bpharmacy: 'B.Pharmacy',
  bachelorofscience: 'B.Sc',
  bacheloroftechnology: 'B.Tech',
  bachelorofcommerce: 'B.Com',
  bachelorofarts: 'BA',
  masterofscience: 'M.Sc',
  masteroftechnology: 'M.Tech',
  masterofcomputerapplications: 'MCA',
  bachelorofcomputerapplications: 'BCA',
  masterofbusinessadministration: 'MBA',
  intermediate: 'Intermediate',
  '12th': 'Intermediate',
  inter: 'Intermediate',
  '10th': 'SSC',
  ssc: 'SSC',
  diploma: 'Diploma',
};

// Lowercase, remove dots, spaces, hyphens: "B.Sc" -> "bsc", "B-Tech" -> "btech".
function normalize(input: string): string {
  return input.toLowerCase().replace(/[.\s-]/g, '');
}

export interface DegreeSuggestion {
  name: string;
  category: string;
}

// Fuzzy search: empty or 1-letter input shows the full list; otherwise ranks
// matches by (1) synonym hit, (2) normalized prefix, (3) word-prefix,
// (4) substring anywhere.
export function searchDegrees(input: string): DegreeSuggestion[] {
  const q = input.trim();
  if (!q) return DEGREE_DATABASE.slice(0, 12);

  const norm = normalize(q);

  // Exact synonym hit: put the canonical degree + its family first.
  const synonymTarget = SYNONYMS[norm];
  if (synonymTarget) {
    const family = DEGREE_DATABASE.filter(
      (d) => d.name === synonymTarget || d.category === synonymTarget,
    );
    return family.length > 0 ? family : [...DEGREE_DATABASE];
  }

  const scored: { entry: DegreeEntry; rank: number }[] = [];
  for (const entry of DEGREE_DATABASE) {
    const normName = normalize(entry.name);
    const normCat = normalize(entry.category);
    let rank = 0;

    if (normName.startsWith(norm)) rank = 1;
    else if (entry.name.split(/[\s.]+/).some((w) => normalize(w).startsWith(norm))) rank = 2;
    else if (normCat.startsWith(norm)) rank = 2;
    else if (normName.includes(norm)) rank = 3;

    if (rank > 0) scored.push({ entry, rank });
  }

  scored.sort((a, b) => a.rank - b.rank);
  return scored.map((s) => s.entry);
}

const RECENT_KEY = 'nexpath_recent_degrees';

export function getRecentDegrees(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const list = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(list) ? (list as string[]).slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveRecentDegree(name: string): string[] {
  const updated = [name, ...getRecentDegrees().filter((d) => d !== name)].slice(0, 5);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
  } catch {
    // storage unavailable — recent searches just won't persist
  }
  return updated;
}
