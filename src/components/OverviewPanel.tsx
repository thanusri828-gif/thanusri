import React, { useMemo } from 'react';
import { ArrowUpRight, Bookmark, Calendar, CheckCircle2, Compass } from 'lucide-react';
import type { DashboardTab, JobListing, UserAccount } from '../types';

interface OverviewPanelProps {
  user: UserAccount;
  jobs: JobListing[];
  onNavigateTab: (tab: DashboardTab) => void;
  onToggleSaveJob: (jobId: string) => Promise<void>;
}

export const OverviewPanel: React.FC<OverviewPanelProps> = ({
  user,
  jobs,
  onNavigateTab,
  onToggleSaveJob,
}) => {
  const { profile } = user;

  const profileCompletion = useMemo(() => {
    let score = 0;
    if (profile.fullName.trim()) score += 15;
    if (profile.targetRole.trim()) score += 15;
    if (profile.preferredLocation.trim()) score += 10;
    if (profile.careerGoals.trim()) score += 15;
    if (profile.skills.length >= 3) score += 15;
    if (profile.education.length > 0) score += 10;
    if (profile.experience.length > 0) score += 10;
    if (profile.resumeFileName || profile.resumeSummary) score += 10;
    return Math.min(100, score);
  }, [profile]);

  const avgCourseProgress = useMemo(() => {
    const values = Object.values(user.courseProgress);
    if (values.length === 0) return 0;
    return Math.round(values.reduce((acc, v) => acc + v, 0) / values.length);
  }, [user.courseProgress]);

  const careerReadiness = useMemo(() => {
    const skillFactor = Math.min(100, profile.skills.length * 10);
    return Math.round(profileCompletion * 0.45 + skillFactor * 0.3 + avgCourseProgress * 0.25);
  }, [profileCompletion, profile.skills.length, avgCourseProgress]);

  const recommendedJobs = useMemo(() => {
    const userSkills = new Set(profile.skills.map((s) => s.toLowerCase()));
    return jobs
      .map((job) => {
        const overlap = job.requiredSkills.filter((s) =>
          userSkills.has(s.toLowerCase())
        ).length;
        const pct = Math.min(
          98,
          Math.max(48, Math.round((overlap / Math.max(1, job.requiredSkills.length)) * 100))
        );
        return { job, pct };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3);
  }, [jobs, profile.skills]);

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500">
            {user.isDemo ? 'Demo Workspace · Sample Data Active' : 'Personal Career Workspace'}
          </p>
          <h2 className="font-display text-2xl font-bold text-slate-950 mt-1">
            Welcome back, {profile.fullName}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Target Role: <span className="font-medium text-slate-900">{profile.targetRole}</span>
            <span aria-hidden="true" className="mx-2 text-slate-300">
              ·
            </span>
            <span>{profile.preferredLocation}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigateTab('resume')}
            className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
          >
            Analyze Resume
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('visual-studio')}
            className="px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            Open Visual Studio
          </button>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Career Readiness Score</span>
            <span className="font-mono tabular-nums text-indigo-700 font-semibold">
              {careerReadiness}/100
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-950 font-mono tabular-nums mt-2">
            {careerReadiness}%
          </p>
          <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all duration-300"
              style={{ width: `${careerReadiness}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-500">
            Calculated from profile completeness, skill inventory, and learning progress.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Profile Completion</span>
            <span className="font-mono tabular-nums text-slate-900 font-semibold">
              {profileCompletion}%
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-950 font-mono tabular-nums mt-2">
            {profileCompletion}%
          </p>
          <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 rounded-full transition-all duration-300"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            className="mt-2.5 text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Edit profile details &rarr;
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Learning Hub Progress</span>
            <span className="font-mono tabular-nums text-slate-900 font-semibold">
              {avgCourseProgress}% avg
            </span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-950 font-mono tabular-nums mt-2">
            {profile.skills.length} Skills
          </p>
          <div className="mt-3 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${avgCourseProgress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('skill-gap')}
            className="mt-2.5 text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Run Skill Gap Analyzer &rarr;
          </button>
        </div>
      </div>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Recommended Jobs & AI Recommendations */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-semibold text-slate-950">
                  Recommended Jobs
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Demo listings matched against your listed skills
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('jobs')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                View all jobs &rarr;
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recommendedJobs.map(({ job, pct }) => {
                const saved = user.savedJobIds.includes(job.id);
                return (
                  <div key={job.id} className="py-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span>{job.company}</span>
                        <span aria-hidden="true">·</span>
                        <span>{job.location}</span>
                        <span aria-hidden="true">·</span>
                        <span>Demo</span>
                      </div>
                      <h4 className="text-sm font-semibold text-slate-950 mt-1">
                        {job.title}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1">
                        {job.salaryRange} · {job.experienceLevel} ·{' '}
                        {job.requiredSkills.slice(0, 3).join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono tabular-nums font-semibold text-indigo-700">
                        {pct}% match
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleSaveJob(job.id)}
                        aria-label={saved ? 'Unsave job' : 'Save job'}
                        className={`p-2 rounded-lg border transition-colors ${
                          saved
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                            : 'bg-white border-slate-200 text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-950 text-white rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold flex items-center gap-2">
                <Compass className="w-4 h-4 text-indigo-400" />
                AI Career Next Actions
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('assistant')}
                className="text-xs font-medium text-indigo-300 hover:text-white inline-flex items-center gap-1"
              >
                Ask Assistant
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-slate-800 text-sm">
              <div className="py-3 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-slate-200">
                  Run an ATS scan on <span className="font-medium text-white">{profile.resumeFileName || 'your resume'}</span> targeting <span className="font-medium text-white">{profile.targetRole}</span>.
                </p>
              </div>
              <div className="py-3 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-slate-200">
                  Practice 5 behavioral and technical questions in the Interview Preparation module before upcoming screens.
                </p>
              </div>
              <div className="py-3 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-slate-200">
                  Use the Live Voice Visual Studio to polish your LinkedIn headshot or portfolio showcase photo.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Upcoming Interviews & Recent Activities */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-950 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600" />
                Upcoming Interviews
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('interview')}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                Practice &rarr;
              </button>
            </div>

            {user.upcomingInterviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-5">
                No upcoming interview reminders scheduled yet. Use Interview Prep to rehearse for your target role.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {user.upcomingInterviews.map((item) => (
                  <div key={item.id} className="py-3.5">
                    <p className="text-xs font-mono text-indigo-700">{item.dateLabel}</p>
                    <p className="text-sm font-semibold text-slate-950 mt-0.5">
                      {item.role} · {item.company}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.format}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="text-base font-semibold text-slate-950 pb-3 border-b border-slate-100">
              Recent Activity
            </h3>
            <div className="divide-y divide-slate-100">
              {user.recentActivities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800">{act.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {act.category} · {act.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
