import { useState, useEffect } from 'react';
import {
  GraduationCap, Briefcase, HelpCircle, Clock, IndianRupee,
  Check, ChevronDown, ChevronUp,
} from 'lucide-react';
import { SectionHeader } from './SkillPicker';
import { getDegreeProfile, getRecentQualifications, saveRecentQualification } from '@/lib/degreeMap';
import { searchDegrees } from '@/lib/degreeDb';

export function DegreeCompass({ selectedDegree }: { selectedDegree: string }) {
  const [activeDegree, setActiveDegree] = useState(selectedDegree);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(getRecentQualifications());
  }, []);

  useEffect(() => {
    if (selectedDegree) {
      setActiveDegree(selectedDegree);
      setRecent(saveRecentQualification(selectedDegree));
    }
  }, [selectedDegree]);

  const profile = activeDegree ? getDegreeProfile(activeDegree) : null;

  return (
    <div className="space-y-6">
      <section className="animate-slide-up">
        <SectionHeader
          step={0}
          title="Your Qualification Compass"
          subtitle={`Skills, jobs, and interview prep for your qualification${activeDegree ? `: ${activeDegree}` : ''}`}
        />
        {!activeDegree && (
          <p className="rounded-2xl bg-white p-5 text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            Enter your qualification above (e.g., B.Sc Computer Science) to see matching skills, jobs, and interview prep instantly.
          </p>
        )}
        {recent.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
              <Clock className="h-3.5 w-3.5" />
              Last Searched:
            </span>
            {recent.map((name) => (
              <button
                key={name}
                onClick={() => setActiveDegree(name)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  activeDegree === name
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </section>

      {profile && activeDegree && (
        <>
          {/* A) Related Skills */}
          <section className="animate-slide-up">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
                <GraduationCap className="h-5 w-5 text-navy-600" />
                Skills Required for {activeDegree}
              </h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-teal-50 px-3.5 py-1.5 text-sm font-medium text-teal-700 ring-1 ring-teal-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* B) Related Jobs */}
          <section className="animate-slide-up">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
                <Briefcase className="h-5 w-5 text-navy-600" />
                Jobs for {activeDegree}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {profile.jobs.map((job) => (
                  <div
                    key={job.role}
                    className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 transition hover:ring-teal-300"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-navy-900">{job.role}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                          job.match >= 80
                            ? 'bg-teal-100 text-teal-700'
                            : job.match >= 70
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {job.match}%
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-teal-700">
                      <IndianRupee className="h-3 w-3" />
                      {job.salary}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {job.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-600 ring-1 ring-slate-200"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* C) Interview Preparation */}
          <section className="animate-slide-up">
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-navy-900">
                <HelpCircle className="h-5 w-5 text-navy-600" />
                10 Interview Questions for {activeDegree}
              </h3>
              <div className="space-y-2">
                {profile.questions.map((q, idx) => (
                  <details
                    key={idx}
                    className="group overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200"
                  >
                    <summary className="flex cursor-pointer items-center gap-3 p-3 text-left transition hover:bg-white">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-sm font-semibold text-navy-900">{q}</span>
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 group-open:hidden" />
                      <ChevronUp className="hidden h-4 w-4 shrink-0 text-slate-400 group-open:block" />
                    </summary>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
