import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Loader2, Search, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import type { JobListing, UserAccount } from '../types';

interface JobsPanelProps {
  user: UserAccount;
  jobs: JobListing[];
  onToggleSave: (jobId: string) => Promise<void>;
  onApplyJob: (jobId: string) => Promise<void>;
}

export const JobsPanel: React.FC<JobsPanelProps> = ({
  user,
  jobs,
  onToggleSave,
  onApplyJob,
}) => {
  const [query, setQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All');
  const [levelFilter, setLevelFilter] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>(jobs[0]?.id ?? '');

  const [aiScores, setAiScores] = useState<
    Record<string, { aiMatchScore: number; aiMatchReason: string }>
  >({});
  const [scoring, setScoring] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);

  const locations = useMemo(() => {
    const set = new Set(jobs.map((j) => j.workType));
    return ['All', ...Array.from(set)];
  }, [jobs]);

  const enrichedJobs = useMemo(() => {
    const userSkills = new Set(user.profile.skills.map((s) => s.toLowerCase()));
    return jobs.map((job) => {
      const aiData = aiScores[job.id];
      const overlap = job.requiredSkills.filter((s) =>
        userSkills.has(s.toLowerCase())
      ).length;
      const fallbackPct = Math.min(
        96,
        Math.max(45, Math.round((overlap / Math.max(1, job.requiredSkills.length)) * 100))
      );
      return {
        ...job,
        matchScore: aiData ? aiData.aiMatchScore : fallbackPct,
        matchReason:
          aiData?.aiMatchReason ??
          `${overlap} of ${job.requiredSkills.length} listed skills match your profile`,
        isAiScored: Boolean(aiData),
      };
    });
  }, [jobs, aiScores, user.profile.skills]);

  const filteredJobs = useMemo(() => {
    return enrichedJobs
      .filter((job) => {
        if (savedOnly && !user.savedJobIds.includes(job.id)) return false;
        if (locationFilter !== 'All' && job.workType !== locationFilter) return false;
        if (levelFilter !== 'All' && job.experienceLevel !== levelFilter) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          const haystack = `${job.title} ${job.company} ${job.location} ${job.requiredSkills.join(' ')}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [enrichedJobs, savedOnly, user.savedJobIds, locationFilter, levelFilter, query]);

  const selectedJob =
    filteredJobs.find((j) => j.id === selectedJobId) ?? filteredJobs[0] ?? null;

  const handleRunAiMatch = async () => {
    setScoring(true);
    setScoreError(null);
    try {
      const res = await api.scoreJobs();
      const map: Record<string, { aiMatchScore: number; aiMatchReason: string }> = {};
      for (const item of res.scores) {
        map[item.id] = {
          aiMatchScore: item.aiMatchScore,
          aiMatchReason: item.aiMatchReason,
        };
      }
      setAiScores(map);
    } catch (err) {
      setScoreError(err instanceof Error ? err.message : 'Unable to compute AI matches.');
    } finally {
      setScoring(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-950">
              Job Recommendations
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Curated demo listings with live filtering, bookmarking, and Gemini AI match scoring.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunAiMatch}
            disabled={scoring}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {scoring ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            {scoring ? 'Scoring Matches...' : 'Recalculate AI Match'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, company, or skill..."
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
            />
          </div>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by work type"
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Work Types' : loc}
              </option>
            ))}
          </select>

          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter by experience level"
            className="px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
          >
            <option value="All">All Experience Levels</option>
            <option value="Entry Level">Entry Level</option>
            <option value="Mid-Level">Mid-Level</option>
            <option value="Senior">Senior</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
          <span className="tabular-nums">
            Showing {filteredJobs.length} of {jobs.length} demo roles
          </span>
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className={`px-3 py-1.5 rounded-md font-medium border transition-colors ${
              savedOnly
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Saved Only ({user.savedJobIds.length})
          </button>
        </div>

        {scoreError && (
          <div className="px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {scoreError}
          </div>
        )}
      </div>

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
          {filteredJobs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No jobs match the current filters.
            </div>
          ) : (
            filteredJobs.map((job) => {
              const isSelected = selectedJob?.id === job.id;
              const isSaved = user.savedJobIds.includes(job.id);
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJobId(job.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setSelectedJobId(job.id);
                  }}
                  className={`p-4 cursor-pointer transition-colors ${
                    isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {job.company} · {job.workType} · Demo
                      </p>
                      <h3 className="text-sm font-semibold text-slate-950 mt-0.5 truncate">
                        {job.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        {job.location} · {job.salaryRange}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span className="text-xs font-mono tabular-nums font-semibold text-indigo-700">
                        {job.matchScore}% match
                      </span>
                      {isSaved && (
                        <span className="text-[11px] text-indigo-600 font-medium">
                          Saved
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          {!selectedJob ? (
            <p className="text-sm text-slate-500">Select a listing to view details.</p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <p className="text-xs text-slate-500">
                    {selectedJob.company} · {selectedJob.location} · Posted{' '}
                    {selectedJob.postedAgo} · Demo Listing
                  </p>
                  <h3 className="font-display text-xl font-bold text-slate-950 mt-1">
                    {selectedJob.title}
                  </h3>
                  <p className="text-sm text-slate-700 mt-1 font-mono tabular-nums">
                    {selectedJob.salaryRange} · {selectedJob.experienceLevel} ·{' '}
                    {selectedJob.workType}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleSave(selectedJob.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                      user.savedJobIds.includes(selectedJob.id)
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    {user.savedJobIds.includes(selectedJob.id) ? 'Saved' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyJob(selectedJob.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    {user.appliedJobIds.includes(selectedJob.id)
                      ? 'Application Tracked'
                      : 'Track & Apply'}
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                <p className="text-xs font-semibold text-indigo-700">
                  {selectedJob.isAiScored ? 'AI Match Assessment' : 'Skill Match Estimate'} ·{' '}
                  <span className="font-mono tabular-nums">
                    {selectedJob.matchScore}%
                  </span>
                </p>
                <p className="text-sm text-slate-700 mt-1">{selectedJob.matchReason}</p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Role Overview
                </h4>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedJob.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Required Skills
                </h4>
                <p className="text-sm text-slate-800">
                  {selectedJob.requiredSkills.join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
