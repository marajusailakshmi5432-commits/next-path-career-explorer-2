import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { SectionHeader } from './SkillPicker';

const FAQS = [
  {
    q: 'What is NexPath and who is it for?',
    a: 'NexPath is a free career guidance platform for students, freshers, and career changers. Enter your qualification (like B.Com or B.Tech), pick your skills, and instantly see matching job roles with salaries, company interview prep, and a resume ATS score.',
  },
  {
    q: 'How does the ATS resume score checker work?',
    a: 'Upload your resume PDF and NexPath reads the full text, then scores it out of 100 across five real checks: skills match (30), projects quality (30), education (15), experience or certifications (15), and formatting (10). You get a clear breakdown showing exactly where you lost marks and how to improve.',
  },
  {
    q: 'Is my resume or data stored anywhere?',
    a: 'No. Your resume is read entirely in your browser to extract text and calculate the score. Nothing is uploaded to a server, and nothing is stored.',
  },
  {
    q: 'What qualifications does NexPath support?',
    a: 'All major degrees and backgrounds: B.Sc, B.Tech, B.Com, BBA, BCA, BA, MBA, MCA, M.Sc, M.Tech, Diploma, Intermediate, and SSC. You can also type any custom qualification and NexPath still shows you relevant skills, jobs, and interview questions.',
  },
  {
    q: 'Can I search for any company or job role?',
    a: 'Yes. NexPath never shows "not found" — search any company or role and it builds a full profile on the spot: required skills, salary range, hiring process, and interview questions with sample answers.',
  },
  {
    q: 'Is NexPath free to use?',
    a: 'Yes, every feature is free: role matching, company interview prep, degree-based career suggestions, and the ATS resume score checker with a downloadable PDF report.',
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="animate-slide-up">
      <SectionHeader
        step={0}
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about using NexPath for your career planning."
      />
      <div className="space-y-2">
        {FAQS.map((item, idx) => {
          const open = openIndex === idx;
          return (
            <div
              key={idx}
              className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200"
            >
              <button
                onClick={() => setOpenIndex(open ? null : idx)}
                className="flex w-full items-center gap-3 p-4 text-left transition hover:bg-slate-50 sm:p-5"
                aria-expanded={open}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-100 text-navy-700" style={{ backgroundColor: '#eef2ff' }}>
                  <HelpCircle className="h-4 w-4" />
                </span>
                <span className="flex-1 text-sm font-semibold text-navy-900 sm:text-base">
                  {item.q}
                </span>
                {open ? (
                  <ChevronUp className="h-5 w-5 shrink-0 text-slate-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 shrink-0 text-slate-400" />
                )}
              </button>
              {open && (
                <div className="border-t border-slate-100 px-4 py-4 pl-[4.25rem] sm:px-5 sm:pl-[4.75rem]">
                  <p className="text-sm leading-relaxed text-slate-600">{item.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
