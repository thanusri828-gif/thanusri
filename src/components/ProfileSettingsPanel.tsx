import React, { useState } from 'react';
import { Check, Loader2, Plus, Trash2 } from 'lucide-react';
import type { DashboardTab, UserAccount, UserProfile } from '../types';

interface ProfileSettingsPanelProps {
  mode: 'profile' | 'settings';
  user: UserAccount;
  onSaveProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onNavigateTab: (tab: DashboardTab) => void;
  onLogout: () => void;
}

export const ProfileSettingsPanel: React.FC<ProfileSettingsPanelProps> = ({
  mode,
  user,
  onSaveProfile,
  onNavigateTab,
  onLogout,
}) => {
  const [form, setForm] = useState<UserProfile>(user.profile);
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    try {
      await onSaveProfile(form);
      setSavedMsg('Profile saved and synced to AI personalization.');
      setTimeout(() => setSavedMsg(null), 3500);
    } finally {
      setSaving(false);
    }
  };

  if (mode === 'settings') {
    return (
      <div className="max-w-3xl space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-slate-950">
            Account &amp; Workspace Settings
          </h2>
          <div className="divide-y divide-slate-100 text-sm">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">Signed-In Account</p>
                <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
              </div>
              <span className="text-xs font-medium text-slate-600">
                {user.isDemo ? 'Demo Workspace' : 'Registered Account'}
              </span>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">AI Personalization Context</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Career Assistant, Resume Analyzer, Skill Gap, and Job Match use your profile skills and target role.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('profile')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                Edit Profile &rarr;
              </button>
            </div>

            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-slate-900">Session</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sign out of this Careers session.
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="px-4 py-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <img
            src={form.avatarUrl}
            alt={form.fullName}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border border-slate-200 bg-slate-100"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950">
              {form.fullName || 'Your Career Profile'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{form.headline}</p>
            <button
              type="button"
              onClick={() => onNavigateTab('visual-studio')}
              className="mt-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Edit portrait in Live Visual Studio &rarr;
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          Save Profile
        </button>
      </div>

      {savedMsg && (
        <div className="px-4 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
          {savedMsg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Full Name
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            required
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Headline
          </label>
          <input
            type="text"
            value={form.headline}
            onChange={(e) => setForm({ ...form, headline: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Target Job Role
          </label>
          <input
            type="text"
            value={form.targetRole}
            onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Preferred Location
          </label>
          <input
            type="text"
            value={form.preferredLocation}
            onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Career Stage / Experience Level
          </label>
          <select
            value={form.experienceLevel}
            onChange={(e) =>
              setForm({
                ...form,
                experienceLevel: e.target.value as UserProfile['experienceLevel'],
              })
            }
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          >
            <option value="Student">Student</option>
            <option value="Fresh Graduate">Fresh Graduate</option>
            <option value="Mid-Level">Mid-Level</option>
            <option value="Senior">Senior</option>
            <option value="Career Switcher">Career Switcher</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Resume File Name
          </label>
          <input
            type="text"
            value={form.resumeFileName ?? ''}
            onChange={(e) => setForm({ ...form, resumeFileName: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-700 mb-1.5">
            Career Goals
          </label>
          <textarea
            rows={3}
            value={form.careerGoals}
            onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Skills & Interests */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">Skills</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              placeholder="Add skill (e.g. GraphQL)"
              className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            />
            <button
              type="button"
              onClick={() => {
                const s = skillInput.trim();
                if (s && !form.skills.includes(s)) {
                  setForm({ ...form, skills: [...form.skills, s] });
                  setSkillInput('');
                }
              }}
              className="px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {form.skills.map((skill) => (
              <div
                key={skill}
                className="py-2 flex items-center justify-between text-sm text-slate-800"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({ ...form, skills: form.skills.filter((x) => x !== skill) })
                  }
                  aria-label={`Remove ${skill}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">Career Interests</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={interestInput}
              onChange={(e) => setInterestInput(e.target.value)}
              placeholder="Add interest (e.g. FinTech)"
              className="flex-1 px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
            />
            <button
              type="button"
              onClick={() => {
                const i = interestInput.trim();
                if (i && !form.careerInterests.includes(i)) {
                  setForm({
                    ...form,
                    careerInterests: [...form.careerInterests, i],
                  });
                  setInterestInput('');
                }
              }}
              className="px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {form.careerInterests.map((interest) => (
              <div
                key={interest}
                className="py-2 flex items-center justify-between text-sm text-slate-800"
              >
                <span>{interest}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      careerInterests: form.careerInterests.filter((x) => x !== interest),
                    })
                  }
                  aria-label={`Remove ${interest}`}
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Education & Experience */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-950">Education</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  education: [
                    ...form.education,
                    {
                      id: `edu-${Date.now()}`,
                      institution: 'University Name',
                      degree: 'Degree / Major',
                      period: '2020 – 2024',
                    },
                  ],
                })
              }
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              + Add Education
            </button>
          </div>
          <div className="space-y-3">
            {form.education.map((edu, idx) => (
              <div key={edu.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...form.education];
                    next[idx] = { ...edu, institution: e.target.value };
                    setForm({ ...form, education: next });
                  }}
                  className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-200 rounded"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...edu, degree: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={edu.period}
                    onChange={(e) => {
                      const next = [...form.education];
                      next[idx] = { ...edu, period: e.target.value };
                      setForm({ ...form, education: next });
                    }}
                    className="w-28 px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-950">Experience</h3>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  experience: [
                    ...form.experience,
                    {
                      id: `exp-${Date.now()}`,
                      company: 'Company Name',
                      role: 'Role Title',
                      period: '2024 – Present',
                      summary: 'Key contributions and impact.',
                    },
                  ],
                })
              }
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              + Add Experience
            </button>
          </div>
          <div className="space-y-3">
            {form.experience.map((exp, idx) => (
              <div key={exp.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, role: e.target.value };
                      setForm({ ...form, experience: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 text-sm bg-white border border-slate-200 rounded"
                  />
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...form.experience];
                      next[idx] = { ...exp, company: e.target.value };
                      setForm({ ...form, experience: next });
                    }}
                    className="flex-1 px-2.5 py-1.5 text-sm bg-white border border-slate-200 rounded"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.summary}
                  onChange={(e) => {
                    const next = [...form.experience];
                    next[idx] = { ...exp, summary: e.target.value };
                    setForm({ ...form, experience: next });
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
};
