import React, { useRef, useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import { api } from '../lib/api';
import type { ResumeAnalysisResult, UserProfile } from '../types';

interface ResumeAnalyzerPanelProps {
  profile: UserProfile;
  onAnalysisComplete?: () => Promise<void>;
}

const SAMPLE_RESUME_TEXT = `ALEX MORGAN
Seattle, WA · alex.morgan@careers.demo

SUMMARY
Product-minded Software Engineer with 2+ years of experience building React, TypeScript, and Node.js applications.

EXPERIENCE
BrightPath Software — Software Engineer (2023 – Present)
- Built React and TypeScript analytics views for enterprise HR customers.
- Reduced dashboard load times by 32% through query optimization and code splitting.
- Partnered with design and product leads on multi-step onboarding workflows.

EDUCATION
University of Washington — B.S. in Computer Science (2019 – 2023)

SKILLS
TypeScript, React, Node.js, Tailwind CSS, SQL, REST APIs, Git`;

export const ResumeAnalyzerPanel: React.FC<ResumeAnalyzerPanelProps> = ({
  profile,
  onAnalysisComplete,
}) => {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [resumeText, setResumeText] = useState(SAMPLE_RESUME_TEXT);
  const [pdfFileName, setPdfFileName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ResumeAnalysisResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file (.pdf).');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx >= 0) {
        setPdfBase64(dataUrl.slice(commaIdx + 1));
        setPdfFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.analyzeResume({
        targetRole,
        resumeText: pdfBase64 ? undefined : resumeText,
        pdfBase64: pdfBase64 || undefined,
        fileName: pdfFileName || undefined,
      });
      setResult(res.analysis);
      if (onAnalysisComplete) {
        await onAnalysisComplete();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Resume analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-xl font-bold text-slate-950">
          AI Resume Analyzer
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Upload a PDF resume or paste your text to generate an ATS compatibility audit, keyword checklist, and structural feedback.
        </p>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                PDF Resume Upload
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
                >
                  <Upload className="w-4 h-4" />
                  {pdfFileName ? 'Replace PDF' : 'Upload PDF'}
                </button>
                {pdfFileName && (
                  <span className="text-xs text-indigo-700 font-medium truncate">
                    <FileText className="w-3.5 h-3.5 inline mr-1" />
                    {pdfFileName}
                  </span>
                )}
                {pdfBase64 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPdfBase64(null);
                      setPdfFileName(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-800"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          {!pdfBase64 && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Or Paste Resume Content (Demo sample pre-loaded)
              </label>
              <textarea
                rows={7}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>
          )}

          {error && (
            <div className="px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Analyzing Resume with Gemini...' : 'Run ATS & Structure Analysis'}
          </button>
        </form>
      </div>

      {result && (
        <div className="space-y-6">
          {/* Score Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Overall Score', value: result.overallScore },
              { label: 'ATS Compatibility', value: result.atsCompatibility },
              { label: 'Structure & Clarity', value: result.structureScore },
              { label: 'Quantified Impact', value: result.impactScore },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-white border border-slate-200 rounded-xl p-5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="font-display text-3xl font-bold text-slate-950 font-mono tabular-nums mt-1.5">
                  {item.value}%
                </p>
                <div className="mt-3 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.value >= 80
                        ? 'bg-emerald-600'
                        : item.value >= 60
                        ? 'bg-indigo-600'
                        : 'bg-amber-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(0, item.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div>
                <h3 className="text-base font-semibold text-slate-950">
                  Executive Assessment
                </h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {result.summary}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-700 mb-2">
                  Key Strengths
                </h4>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {result.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                    Missing Skills
                  </h4>
                  <p className="text-sm text-rose-700">
                    {result.missingSkills.join(' · ') || 'None flagged'}
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-700 mb-1.5">
                    Recommended ATS Keywords
                  </h4>
                  <p className="text-sm text-indigo-700">
                    {result.recommendedKeywords.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="text-base font-semibold text-slate-950 pb-3 border-b border-slate-100">
                Actionable Improvements
              </h3>
              <div className="divide-y divide-slate-100">
                {result.improvements.map((imp, idx) => (
                  <div key={`${imp.section}-${idx}`} className="py-3.5">
                    <p className="text-xs font-semibold text-indigo-700">{imp.section}</p>
                    <p className="text-sm font-medium text-slate-900 mt-0.5">
                      {imp.issue}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{imp.suggestion}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
