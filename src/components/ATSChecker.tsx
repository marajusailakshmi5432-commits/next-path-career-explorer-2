import { useState, useRef } from 'react';
import {
  Upload, FileText, ScanLine, Check, X,
  Lightbulb, AlertTriangle, Loader2,
} from 'lucide-react';
import { SectionHeader } from './SkillPicker';
import {
  analyzeResume, ROLE_OPTIONS, type ATSResult, type ScoreBreakdown, type ResumeRole,
} from '@/lib/atsCheck';
import { downloadATSReportPDF } from '@/lib/pdfUtils';
import { Briefcase } from 'lucide-react';

const LOCAL_WORKER = '/pdf.worker.min.js';
const PDFJS_CDN_WORKER =
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

export function ATSChecker() {
  const [selectedRole, setSelectedRole] = useState<ResumeRole>('Fresher');
  const [result, setResult] = useState<ATSResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [charCount, setCharCount] = useState(0);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setResult(null);
    setCharCount(0);
    setFileName(file.name);
    setLoading(true);

    try {
      const text = await extractPdfText(file);
      if (text.trim().length < 20) {
        setError('Please try another PDF');
        return;
      }
      setCharCount(text.length);
      console.log('[ATS] Extracted text from PDF:\n', text);
      setResult(analyzeResume(text, selectedRole));
    } catch {
      setError('Please try another PDF');
    } finally {
      setLoading(false);
    }
  }

  async function extractPdfText(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();

    // Attempt 1: same-origin worker copied into public/ (always available, no network)
    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = LOCAL_WORKER;
      return await extractWithPdfjs(pdfjs, arrayBuffer.slice(0));
    } catch {
      // fall through
    }

    // Attempt 2: CDN worker
    try {
      const pdfjs = await import('pdfjs-dist');
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_CDN_WORKER;
      return await extractWithPdfjs(pdfjs, arrayBuffer.slice(0));
    } catch {
      // fall through
    }

    // Attempt 3: raw text scan (no worker, no network needed)
    const fallbackText = extractRawText(new Uint8Array(arrayBuffer));
    if (fallbackText) return fallbackText;

    throw new Error('Could not read PDF');
  }

  async function extractWithPdfjs(
    pdfjs: typeof import('pdfjs-dist'),
    data: ArrayBuffer,
  ): Promise<string> {
    const pdf = await pdfjs.getDocument({ data }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      pages.push(
        content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' '),
      );
    }
    return pages.join(' ').replace(/\s+/g, ' ').trim();
  }

  // Last-resort parser: scans uncompressed text operators in the raw PDF.
  // Most FlowCV-style resumes keep text in plain content streams, so this
  // recovers text when pdf.js cannot run (e.g., CDN blocked).
  function extractRawText(bytes: Uint8Array): string | null {
    try {
      let raw: string;
      try {
        raw = new TextDecoder('latin1').decode(bytes);
      } catch {
        return null;
      }
      if (!raw.startsWith('%PDF')) return null;

      const matches = raw.match(/\(((?:\\.|[^\\()])*)\)/g);
      if (!matches) return null;

      const parts: string[] = [];
      for (const m of matches) {
        const s = m.slice(1, -1);
        if (s.length < 2) continue;
        if (!/[a-zA-Z0-9]/.test(s)) continue;
        if (s.startsWith('/')) continue;
        if (/^[A-Za-z]\+[A-Za-z0-9]+$/.test(s)) continue;
        parts.push(s.replace(/\\([()\\])/g, '$1'));
      }
      const text = parts.join(' ').replace(/\s+/g, ' ').trim();
      return text.length >= 20 ? text : null;
    } catch {
      return null;
    }
  }

  function handleRoleChange(role: ResumeRole) {
    setSelectedRole(role);
  }

  function handleClear() {
    setResult(null);
    setFileName('');
    setCharCount(0);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleDownloadPDF() {
    if (!result) return;
    setDownloading(true);
    try {
      await downloadATSReportPDF({
        score: result.score,
        matchedSkills: result.matchedKeywords,
        missingKeywords: result.missingKeywords,
        tips: result.tips,
        targetRole: result.roleName,
        breakdown: [
          { label: 'Skills Match', ...result.breakdown.skills },
          { label: 'Projects Quality', ...result.breakdown.projects },
          { label: 'Education', ...result.breakdown.education },
          { label: 'Experience / Certifications', ...result.breakdown.experience },
          { label: 'Resume Format', ...result.breakdown.format },
        ],
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="animate-slide-up">
        <SectionHeader
          step={0}
          title="ATS Resume Score Checker"
          subtitle="Upload your resume PDF to get an instant ATS compatibility score, missing keywords, and tips to improve."
        />

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
          {/* Job role selection — step 1 */}
          <div className="mb-5">
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
              <Briefcase className="h-4 w-4 text-navy-600" />
              Step 1: Select Your Job Role
            </p>
            <div className="flex flex-wrap gap-2">
              {ROLE_OPTIONS.map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedRole === role
                      ? 'bg-navy-800 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Upload zone — step 2, the only option */}
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy-900">
              <Upload className="h-4 w-4 text-navy-600" />
              Step 2: Upload Resume PDF
            </p>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center transition hover:border-teal-400 hover:bg-teal-50"
            >
              <FileText className="h-10 w-10 text-slate-400" />
              <p className="mt-3 text-sm font-medium text-slate-600">
                Click to upload your resume PDF
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Text-based PDF only — we&apos;ll extract the text automatically
              </p>
              {fileName && (
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-teal-700">
                  <Check className="h-3 w-3" />
                  {fileName}
                </p>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>

          {/* Debug: extracted character count */}
          {charCount > 0 && (
            <p className="mt-3 text-xs font-medium text-slate-500">
              Extracted {charCount} characters from PDF
            </p>
          )}

          {(fileName || result || error) && (
            <div className="mt-4">
              <button
                onClick={handleClear}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-600 ring-1 ring-slate-300 transition hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                Clear
              </button>
            </div>
          )}

          {loading && (
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-navy-50 px-4 py-3 text-sm font-medium text-navy-700 ring-1 ring-navy-200">
              <Loader2 className="h-4 w-4 animate-spin" />
              Reading your PDF...
            </div>
          )}

          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700 ring-1 ring-amber-200">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}
        </div>
      </section>

      {/* Results */}
      {result && (
        <ATSResultCard
          result={result}
          onDownload={handleDownloadPDF}
          downloading={downloading}
        />
      )}
    </div>
  );
}

function ATSResultCard({
  result,
  onDownload,
  downloading,
}: {
  result: ATSResult;
  onDownload: () => void;
  downloading: boolean;
}) {
  const { score, breakdown, matchedKeywords, missingKeywords, tips } = result;
  const scoreColor = score >= 70 ? '#0d9488' : score >= 40 ? '#d97706' : '#dc2626';
  const scoreLabel = score >= 70 ? 'Good' : score >= 40 ? 'Needs Work' : 'Poor';

  return (
    <section className="animate-slide-up">
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 border-b border-slate-100 bg-slate-50/50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy-800 text-white">
              <ScanLine className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-navy-900">Your ATS Score</h3>
              <span className="text-sm text-slate-500">{scoreLabel} compatibility</span>
            </div>
          </div>
          <button
            onClick={onDownload}
            disabled={downloading}
            className="flex items-center justify-center gap-2 rounded-xl bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:opacity-60"
          >
            <FileText className="h-4 w-4" />
            {downloading ? 'Generating...' : 'Download Report'}
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          {/* Score circle */}
          <div className="flex flex-col items-center sm:flex-row sm:gap-8">
            <ScoreCircle score={score} color={scoreColor} />
            <div className="mt-4 grid w-full grid-cols-2 gap-3 sm:mt-0">
            <StatBox
              icon={Check}
              label="Skills Found"
              value={matchedKeywords.length}
              color="text-teal-600"
              bg="bg-teal-50"
            />
            <StatBox
              icon={X}
              label="Skills Missing"
              value={missingKeywords.length}
              color="text-amber-600"
              bg="bg-amber-50"
            />
          </div>
          </div>

          {/* Score breakdown — why the score is what it is */}
          <BreakdownList breakdown={breakdown} />

          {/* Matched keywords */}
          {matchedKeywords.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-navy-900">
                <Check className="h-4 w-4 text-teal-600" />
                Keywords Found in Resume
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 ring-1 ring-teal-200"
                  >
                    <Check className="h-3 w-3" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Missing keywords */}
          {missingKeywords.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-navy-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Missing Keywords (Add These)
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {missingKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-200"
                  >
                    <X className="h-3 w-3" />
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tips */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-900">
              <Lightbulb className="h-4 w-4 text-navy-600" />
              3 Tips to Improve Your Score
            </h4>
            <div className="space-y-2">
              {tips.map((tip, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-slate-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function BreakdownList({ breakdown }: { breakdown: ScoreBreakdown }) {
  const rows: { label: string; data: ScoreBreakdown['skills'] }[] = [
    { label: 'Skills Match', data: breakdown.skills },
    { label: 'Projects Quality', data: breakdown.projects },
    { label: 'Education', data: breakdown.education },
    { label: 'Experience / Certifications', data: breakdown.experience },
    { label: 'Resume Format', data: breakdown.format },
  ];

  return (
    <div>
      <h4 className="mb-3 text-sm font-bold text-navy-900">Score Breakdown</h4>
      <div className="space-y-2">
        {rows.map(({ label, data }) => {
          const pct = Math.round((data.earned / data.max) * 100);
          const barColor = pct >= 70 ? 'bg-teal-500' : pct >= 40 ? 'bg-amber-500' : 'bg-red-500';
          return (
            <div key={label} className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-navy-900">{label}</p>
                <p className="text-sm font-bold text-navy-900">
                  {data.earned}/{data.max}
                </p>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-500`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">{data.note}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScoreCircle({ score, color }: { score: number; color: string }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-28 w-28">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="7" />
          <circle
            cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="7"
            strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.6s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-xs font-semibold text-slate-400">/ 100</span>
        </div>
      </div>
      <p className="mt-1 text-xs font-semibold text-slate-500">ATS Score</p>
    </div>
  );
}

function StatBox({
  icon: Icon,
  label,
  value,
  color,
  bg,
}: {
  icon: typeof Check;
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div className={`flex items-center gap-3 rounded-xl ${bg} p-4`}>
      <Icon className={`h-5 w-5 ${color}`} />
      <div>
        <p className="text-2xl font-bold text-navy-900">{value}</p>
        <p className="text-xs font-medium text-slate-500">{label}</p>
      </div>
    </div>
  );
}
