import React, { useState } from 'react';
import { Loader2, Target } from 'lucide-react';
import { api } from '../lib/api';
import type { SkillGapResult, UserProfile } from '../types';

interface SkillGapPanelProps {
  profile: UserProfile;
}

const ROLE_SUGGESTIONS = [
  'Product Engineer (Full-Stack TypeScript)',
  'AI Applications Engineer',
  'Staff Frontend Architect',
  'Solutions Architect',
  'Technical Product Manager',
];

export const SkillGapPanel: React.FC<SkillGapPanelProps> = ({ profile }) => {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [result, setResult] = useState<SkillGapResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async (roleOverride?: string) => {
    const role = (roleOverride ?? targetRole).trim();
    if (!role) return;
    setError(null);
    setLoading(true);
    try {
      const res = await api.analyzeSkillGap(role);
      setResult(res.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Skill gap analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-950">
          Skill Gap Analyzer
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Compare your current skills ({profile.skills.join(', ')}) against any target role to generate a concrete development roadmap.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {ROLE_SUGGESTIONS.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => {
                setTargetRole(role);
                runAnalysis(role);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                targetRole === role
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runAnalysis();
          }}
          className="mt-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Enter target job role..."
            required
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Target className="w-4 h-4" />
            )}
            Compare Skills &amp; Build Roadmap
          </button>
        </form>

        {error && (
          <div className="mt-4 px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs text-slate-500">Target Role Benchmark</p>
              <h3 className="font-display text-lg font-bold text-slate-950 mt-0.5">
                {result.targetRole}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {result.summary}
              </p>
            </div>
            <div className="shrink-0 text-left md:text-right">
              <p className="text-xs text-slate-500">Current Role Readiness</p>
              <p className="font-display text-3xl font-bold text-indigo-700 font-mono tabular-nums mt-1">
                {result.readinessPercentage}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Proficiency Matrix */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-semibold text-slate-950 pb-3 border-b border-slate-100">
                Proficiency Comparison (Current vs. Required)
              </h3>
              <div className="divide-y divide-slate-100">
                {result.skillMatrix.map((row) => (
                  <div key={row.skill} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-slate-900">{row.skill}</span>
                      <span className="text-xs font-mono tabular-nums text-slate-600">
                        {row.currentLevel}% / {row.requiredLevel}% req · {row.status}
                      </span>
                    </div>
                    <div className="relative h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-slate-300 rounded-full"
                        style={{ width: `${Math.min(100, row.requiredLevel)}%` }}
                      />
                      <div
                        className={`relative h-full rounded-full ${
                          row.status === 'Met'
                            ? 'bg-emerald-600'
                            : row.status === 'Partial'
                            ? 'bg-indigo-600'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, row.currentLevel)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Missing Skills & Roadmap */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-slate-950 pb-3 border-b border-slate-100">
                  Priority Missing Skills
                </h3>
                <p className="text-sm text-rose-700 mt-3 leading-relaxed">
                  {result.missingSkills.join(' · ') || 'No major missing skills identified.'}
                </p>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="text-base font-semibold text-slate-950 pb-3 border-b border-slate-100">
                  Development Roadmap
                </h3>
                <div className="divide-y divide-slate-100">
                  {result.roadmap.map((step) => (
                    <div key={step.phase} className="py-4">
                      <div className="flex items-center justify-between text-xs text-indigo-700 font-mono">
                        <span>{step.phase}</span>
                        <span>{step.estimatedWeeks} weeks</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-950 mt-1">
                        {step.focus}
                      </p>
                      <p className="text-xs text-slate-600 mt-1.5">
                        <strong>Course:</strong> {step.courseRecommendation}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        <strong>Project:</strong> {step.projectRecommendation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
