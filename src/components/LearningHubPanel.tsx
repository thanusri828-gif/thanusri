import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2 } from 'lucide-react';
import type { CourseItem, UserAccount } from '../types';

interface LearningHubPanelProps {
  user: UserAccount;
  courses: CourseItem[];
  onUpdateProgress: (courseId: string, progress: number) => Promise<void>;
}

export const LearningHubPanel: React.FC<LearningHubPanelProps> = ({
  user,
  courses,
  onUpdateProgress,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [savingId, setSavingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (levelFilter === 'All') return courses;
    return courses.filter((c) => c.level === levelFilter);
  }, [courses, levelFilter]);

  const completedCount = useMemo(
    () => courses.filter((c) => (user.courseProgress[c.id] ?? 0) >= 100).length,
    [courses, user.courseProgress]
  );

  const handleStep = async (courseId: string, nextVal: number) => {
    setSavingId(courseId);
    try {
      await onUpdateProgress(courseId, nextVal);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-950">
            Learning &amp; Development Hub
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Recommended courses, portfolio projects, and skill certifications aligned to {user.profile.targetRole}.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-500">Certifications Earned</p>
            <p className="font-display text-xl font-bold text-slate-950 font-mono tabular-nums">
              {completedCount} / {courses.length}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              levelFilter === lvl
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((course) => {
          const progress = user.courseProgress[course.id] ?? 0;
          const isComplete = progress >= 100;
          return (
            <div
              key={course.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {course.provider} · {course.level}
                  </span>
                  <span>{course.duration}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-950 mt-1.5">
                  {course.title}
                </h3>
                <p className="text-xs text-slate-600 mt-2">
                  <strong>Skills:</strong> {course.skillsCovered.join(' · ')}
                </p>
                <p className="text-xs text-slate-600 mt-1.5">
                  <strong>Capstone Project:</strong> {course.projectIdea}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    {isComplete ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Award className="w-3.5 h-3.5 text-indigo-600" />
                    )}
                    {course.certification}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900">
                    {progress}%
                  </span>
                </div>

                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isComplete ? 'bg-emerald-600' : 'bg-indigo-600'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    disabled={savingId === course.id || progress >= 100}
                    onClick={() => handleStep(course.id, Math.min(100, progress + 25))}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                  >
                    {isComplete ? 'Completed' : 'Log +25% Milestone'}
                  </button>
                  {progress > 0 && (
                    <button
                      type="button"
                      disabled={savingId === course.id}
                      onClick={() => handleStep(course.id, 0)}
                      className="text-xs text-slate-500 hover:text-slate-800"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
