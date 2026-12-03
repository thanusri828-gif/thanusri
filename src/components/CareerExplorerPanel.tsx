import React, { useState } from 'react';
import { Compass, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { CareerPathResult, UserProfile } from '../types';

interface CareerExplorerPanelProps {
  profile: UserProfile;
}

const INDUSTRIES = [
  'AI & Applied Machine Learning',
  'Full-Stack & Product Engineering',
  'Design Systems & UX Engineering',
  'Cloud Architecture & Solutions',
  'Product Management & Strategy',
];

export const CareerExplorerPanel: React.FC<CareerExplorerPanelProps> = ({
  profile,
}) => {
  const [focusArea, setFocusArea] = useState(
    profile.careerInterests[0] || 'AI & Applied Machine Learning'
  );
  const [paths, setPaths] = useState<CareerPathResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExplore = async (customArea?: string) => {
    const area = (customArea ?? focusArea).trim();
    setError(null);
    setLoading(true);
    try {
      const res = await api.exploreCareerPaths(area);
      setPaths(res.paths);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to explore career paths.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-950">
          Career Path Explorer
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Discover personalized career tracks, salary benchmarks, required qualifications, and progression roadmaps.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {INDUSTRIES.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => {
                setFocusArea(ind);
                handleExplore(ind);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                focusArea === ind
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleExplore();
          }}
          className="mt-4 flex flex-col sm:flex-row gap-3"
        >
          <input
            type="text"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            placeholder="Enter an industry, interest, or role domain..."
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
              <Compass className="w-4 h-4" />
            )}
            Generate Career Paths
          </button>
        </form>

        {error && (
          <div className="mt-4 px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}
      </div>

      {paths.length === 0 && !loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            Choose an industry focus or enter an interest above to explore tailored career paths.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Each path includes salary insights, skill prerequisites, and a multi-stage progression roadmap.
          </p>
        </div>
      )}

      {paths.length > 0 && (
        <div className="space-y-5">
          {paths.map((path) => (
            <div
              key={path.roleTitle}
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">
                    {path.industry} · {path.demandTrend}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-950 mt-0.5">
                    {path.roleTitle}
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-indigo-700 font-mono tabular-nums">
                    {path.fitScore}% profile fit
                  </p>
                  <p className="text-xs text-slate-600 font-mono tabular-nums mt-0.5">
                    {path.salaryRange}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{path.summary}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                    Qualifications
                  </h4>
                  <ul className="space-y-1 text-slate-600 list-disc pl-4">
                    {path.qualifications.map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                    Technical Skills
                  </h4>
                  <p className="text-slate-700 leading-relaxed">
                    {path.technicalSkills.join(' · ')}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                    Soft Skills
                  </h4>
                  <p className="text-slate-700 leading-relaxed">
                    {path.softSkills.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-xs font-semibold text-slate-700 mb-3">
                  Career Progression Roadmap
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {path.progression.map((stage) => (
                    <div
                      key={stage.stage}
                      className="p-4 rounded-lg bg-slate-50 border border-slate-200"
                    >
                      <p className="text-xs font-mono text-indigo-700">
                        {stage.stage} · {stage.yearsRange}
                      </p>
                      <p className="text-sm font-semibold text-slate-950 mt-1">
                        {stage.title}
                      </p>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {stage.milestone}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
