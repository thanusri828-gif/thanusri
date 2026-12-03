import React, { useState } from 'react';
import { Loader2, Mic, Send } from 'lucide-react';
import { api } from '../lib/api';
import type {
  InterviewFeedbackResult,
  InterviewQuestionItem,
  UserProfile,
} from '../types';

interface InterviewPrepPanelProps {
  profile: UserProfile;
  onPracticeComplete?: () => Promise<void>;
}

export const InterviewPrepPanel: React.FC<InterviewPrepPanelProps> = ({
  profile,
  onPracticeComplete,
}) => {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [mode, setMode] = useState<'Mixed' | 'Technical' | 'HR'>('Mixed');
  const [questions, setQuestions] = useState<InterviewQuestionItem[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<InterviewFeedbackResult | null>(null);

  const [generating, setGenerating] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeQuestion = questions[activeIdx] ?? null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setGenerating(true);
    try {
      const res = await api.generateInterviewQuestions(targetRole, mode);
      setQuestions(res.questions);
      setActiveIdx(0);
      setAnswer('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not generate interview questions.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuestion || !answer.trim()) return;
    setError(null);
    setEvaluating(true);
    try {
      const res = await api.evaluateInterviewAnswer({
        targetRole,
        question: activeQuestion.question,
        answer,
      });
      setFeedback(res.feedback);
      if (onPracticeComplete) {
        await onPracticeComplete();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to evaluate answer.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-950">
          AI Interview Preparation
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Generate role-specific technical and HR interview questions, rehearse answers, and receive structured AI coaching.
        </p>

        <form
          onSubmit={handleGenerate}
          className="mt-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center"
        >
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="Target role for mock interview..."
            required
            className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
          />

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            {(['Mixed', 'Technical', 'HR'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mode === m
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors whitespace-nowrap"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Mic className="w-4 h-4" />
            )}
            Generate Mock Session
          </button>
        </form>

        {error && (
          <div className="mt-4 px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}
      </div>

      {questions.length === 0 && !generating && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            Start a mock interview session above to generate tailored questions.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Practice Technical, HR, or Mixed rounds with instant communication feedback and improved sample answers.
          </p>
        </div>
      )}

      {questions.length > 0 && activeQuestion && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
            {questions.map((q, idx) => (
              <button
                key={q.id || idx}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setFeedback(null);
                  setAnswer('');
                }}
                className={`w-full p-4 text-left transition-colors ${
                  idx === activeIdx ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                }`}
              >
                <p className="text-xs font-mono text-indigo-700">
                  Q{idx + 1} · {q.type} · {q.focusArea}
                </p>
                <p className="text-sm font-medium text-slate-900 mt-1 line-clamp-2">
                  {q.question}
                </p>
              </button>
            ))}
          </div>

          {/* Mock Interview Workspace */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-mono text-indigo-700">
                  Question {activeIdx + 1} of {questions.length} · {activeQuestion.type} ·{' '}
                  {activeQuestion.focusArea}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-950 mt-1">
                  {activeQuestion.question}
                </h3>
                <p className="text-xs text-slate-500 mt-2">
                  <strong>Interviewer looks for:</strong> {activeQuestion.guidance}
                </p>
              </div>

              <form onSubmit={handleEvaluate} className="space-y-3">
                <textarea
                  rows={6}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write your mock interview response here (use STAR method or clear architectural reasoning)..."
                  required
                  className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={evaluating || !answer.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 transition-colors"
                >
                  {evaluating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  Evaluate My Answer
                </button>
              </form>
            </div>

            {feedback && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h4 className="text-base font-semibold text-slate-950">
                    AI Coaching Feedback
                  </h4>
                  <span className="text-sm font-bold font-mono tabular-nums text-indigo-700">
                    Score: {feedback.score}/100
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
                  <div>
                    <h5 className="text-xs font-semibold text-slate-700 mb-1.5">
                      What Worked Well
                    </h5>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {feedback.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="text-xs font-semibold text-slate-700 mb-1.5">
                      Communication Improvements
                    </h5>
                    <ul className="space-y-1 text-slate-700 list-disc pl-4">
                      {feedback.communicationFeedback.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h5 className="text-xs font-semibold text-indigo-700 mb-1.5">
                    Polished Model Answer
                  </h5>
                  <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {feedback.improvedAnswer}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
