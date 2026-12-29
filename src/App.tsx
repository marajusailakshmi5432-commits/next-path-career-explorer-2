import { useState } from 'react';
import { Hero } from '@/components/Hero';
import { Footer } from '@/components/Footer';
import { SkillPicker } from '@/components/SkillPicker';
import { RoleExplorer } from '@/components/RoleExplorer';
import { CompanyPrep } from '@/components/CompanyPrep';
import { ATSChecker } from '@/components/ATSChecker';
import { DegreeCompass } from '@/components/DegreeCompass';
import { FAQ } from '@/components/FAQ';

const GENERAL_SKILLS = [
  'Communication', 'MS Excel', 'Problem Solving', 'Customer Support',
  'Teamwork', 'Time Management', 'Python', 'SQL', 'Leadership',
  'English', 'Aptitude', 'Reasoning',
];

export default function App() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [customSkills, setCustomSkills] = useState<string[]>([]);
  const [savedRoles, setSavedRoles] = useState<string[]>([]);
  const [degree, setDegree] = useState('');

  function toggleSkill(skill: string) {
    setSelectedSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((s) => s !== skill)
        : [...prev, skill]
    );
  }

  function addCustomSkill(skill: string) {
    setCustomSkills((prev) => [...prev, skill]);
  }

  function removeCustomSkill(skill: string) {
    setCustomSkills((prev) => prev.filter((s) => s !== skill));
    setSelectedSkills((prev) => prev.filter((s) => s !== skill));
  }

  function handleSelectDegree(name: string) {
    setDegree(name);
  }

  function handleSaveRole(name: string) {
    setSavedRoles((prev) =>
      prev.includes(name) ? prev : [...prev, name]
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <Hero
        selectedDegree={degree}
        onSelectDegree={handleSelectDegree}
      />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 sm:py-12 lg:py-14">
        <DegreeCompass selectedDegree={degree} />

        <SkillPicker
          availableSkills={GENERAL_SKILLS}
          selectedSkills={selectedSkills}
          customSkills={customSkills}
          onToggle={toggleSkill}
          onAddCustom={addCustomSkill}
          onRemoveCustom={removeCustomSkill}
        />

        <RoleExplorer
          selectedSkills={selectedSkills}
          savedRoles={savedRoles}
          onSaveRole={handleSaveRole}
        />

        <CompanyPrep selectedSkills={selectedSkills} />

        <ATSChecker />

        <FAQ />
      </main>

      <Footer />
    </div>
  );
}
