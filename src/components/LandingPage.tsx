import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  Menu,
  MessageSquare,
  Mic,
  Search,
  Target,
  X,
} from 'lucide-react';
import { VisualBrandStudio } from './VisualBrandStudio';

interface LandingPageProps {
  onNavigateAuth: (mode: 'login' | 'signup') => void;
  onDemoLogin: () => Promise<void>;
}

const FEATURES = [
  {
    number: '01.',
    title: 'AI Career Assistant',
    description:
      'Conversational guidance tailored to your target role, current skill inventory, and timeline—from transition planning to compensation prep.',
    icon: MessageSquare,
    span: 'lg:col-span-2',
  },
  {
    number: '02.',
    title: 'PDF Resume Analyzer',
    description:
      'Upload a real PDF resume for ATS compatibility scoring, keyword alignment, and section-by-section rewrite suggestions.',
    icon: FileText,
    span: 'lg:col-span-1',
  },
  {
    number: '03.',
    title: 'Skill Gap & Roadmaps',
    description:
      'Compare current proficiency against target role benchmarks and generate phased learning and portfolio project plans.',
    icon: Target,
    span: 'lg:col-span-1',
  },
  {
    number: '04.',
    title: 'AI Interview Preparation',
    description:
      'Practice technical and HR rounds with structured evaluation, STAR communication coaching, and sample model answers.',
    icon: Mic,
    span: 'lg:col-span-2',
  },
  {
    number: '05.',
    title: 'Intelligent Job Matching',
    description:
      'Filter curated demo opportunities by location, level, and skill overlap, with AI-computed match scores and bookmarking.',
    icon: Search,
    span: 'lg:col-span-1',
  },
  {
    number: '06.',
    title: 'Learning & Career Explorer',
    description:
      'Explore progression paths, salary bands, and track course milestones toward verified readiness.',
    icon: GraduationCap,
    span: 'lg:col-span-2',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Build your career profile',
    detail:
      'Add your education, experience, skills, and target role—or launch instantly with the pre-populated Demo Workspace.',
  },
  {
    step: '02',
    title: 'Diagnose gaps & polish assets',
    detail:
      'Run PDF resume diagnostics, map missing skills, and refine your professional portrait in the Live Visual Studio.',
  },
  {
    step: '03',
    title: 'Practice interviews & apply',
    detail:
      'Rehearse role-specific questions with AI feedback, track course milestones, and apply to matched roles.',
  },
];

const TESTIMONIALS = [
  {
    name: 'Elena Vance',
    role: 'Director of Engineering',
    company: 'Northbeam Systems',
    avatar: '/src/assets/images/avatar_mentor_1_1796277290002.jpg',
    quote:
      'Graduates who walk into interviews after running structured skill-gap roadmaps and mock evaluations communicate architectural trade-offs with clarity from day one.',
    metric: '42% faster onboarding ramp reported by hiring panels',
  },
  {
    name: 'Marcus Chen',
    role: 'Staff Product Designer',
    company: 'Fieldwork Labs',
    avatar: '/src/assets/images/avatar_mentor_2_1796277290741.jpg',
    quote:
      'Having resume keyword scoring, portfolio desk touch-ups via voice, and targeted interview practice in one quiet workspace removed weeks of scattered job-search friction.',
    metric: '3.2x higher recruiter screen conversion across 6 weeks',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateAuth,
  onDemoLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemo = async () => {
    setDemoLoading(true);
    try {
      await onDemoLogin();
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div id="home" className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#home"
            className="font-display text-xl font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
          >
            Careers
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#home"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#features"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#visual-studio"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Visual Studio
            </a>
            <a
              href="#about"
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAuth('signup')}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 flex flex-col gap-3 text-sm font-medium text-slate-700">
            <a href="#home" onClick={() => setMobileMenuOpen(false)}>
              Home
            </a>
            <a href="#features" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
            <a href="#visual-studio" onClick={() => setMobileMenuOpen(false)}>
              Visual Studio
            </a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)}>
              About
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateAuth('login');
              }}
              className="text-left"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigateAuth('signup');
              }}
              className="mt-1 px-4 py-2.5 text-center font-semibold text-white bg-indigo-600 rounded-lg"
            >
              Get Started
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-indigo-700 tracking-wide mb-4">
              One Platform · Every Career Possibility
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-950 text-balance leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
            >
              Your Entire Career. Powered by AI.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Discover your potential, build your skills, prepare for opportunities, and manage your career journey with one intelligent platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateAuth('signup')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#features"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                Explore Features
              </a>
              <button
                type="button"
                onClick={handleDemo}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors whitespace-nowrap shrink-0"
              >
                {demoLoading ? 'Opening Workspace...' : 'Launch Demo Workspace'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-900 flex-1 min-h-[320px]">
              <img
                src="/src/assets/images/hero_career_workspace_1796277289540.jpg"
                alt="Careers modern architectural studio workspace"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-300">Unified Career Operating System</p>
                  <p className="text-base font-semibold mt-0.5">
                    Resume Diagnostics · Skill Roadmaps · Live Voice Studio
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-200">
                  Demo + Live AI Ready
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width KPI & Interactive Preview Strip below Hero Split */}
        <div className="border-t border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Animated Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div>
                  <p className="text-xs text-slate-500">Career Dashboard Preview (Demo Data)</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    Target Track: Product Engineer · San Francisco / Remote
                  </p>
                </div>
                <span className="text-xs font-mono tabular-nums text-indigo-700 font-semibold">
                  84% Readiness
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-left">
                <div>
                  <p className="text-xs text-slate-500">ATS Compatibility</p>
                  <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
                    89%
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Skills Verified</p>
                  <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
                    7 / 9
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Matched Roles</p>
                  <p className="text-xl font-bold text-slate-950 font-mono tabular-nums mt-1">
                    6 Active
                  </p>
                </div>
              </div>
            </motion.div>

            {/* AI Career Assistant Preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="lg:col-span-5 bg-slate-950 text-white rounded-xl p-5"
            >
              <p className="text-xs text-indigo-300 font-medium">
                AI Career Assistant Preview
              </p>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                &ldquo;Your React and TypeScript profile is strong. Adding one distributed caching project and revising two resume impact metrics raises your match on Senior Product roles by 14 points.&rdquo;
              </p>
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                <span>Powered by Gemini 4 &amp; Live API</span>
                <button
                  type="button"
                  onClick={handleDemo}
                  className="text-indigo-300 hover:text-white font-medium transition-colors"
                >
                  Try Live Workspace &rarr;
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Interactive Live API + Nano Banana Visual Studio Section */}
      <section id="visual-studio" className="max-w-7xl mx-auto px-6 py-16">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-medium text-indigo-700 mb-2">
            Live Multimodal Personal Branding
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
            Point at any part of a picture and say how to change it.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Polish your LinkedIn headshot or portfolio workspace photo without complex photo editors. Drop a spatial pointer on the area to adjust, speak via Gemini Live API, and let Nano Banana update that region cleanly.
          </p>
        </div>

        <VisualBrandStudio compact />
      </section>

      {/* Platform Features Bento Grid */}
      <section id="features" className="bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-medium text-indigo-700 mb-2">Platform Capabilities</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
              Every stage of your career workflow in one operating system.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.number}
                  className={`${feat.span} bg-slate-50/70 border border-slate-200 rounded-xl p-6 flex flex-col justify-between`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono text-slate-500">{feat.number}</span>
                      <Icon className="w-4 h-4 text-indigo-600" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-950">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works & About */}
      <section id="about" className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-indigo-700 mb-2">How Careers Works</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950 text-balance">
              Built for students, graduates, and working professionals.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Instead of juggling separate spreadsheets, static resume templates, and generic chat threads, Careers connects your profile directly to live AI diagnostics, job matching, and interview coaching.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200 bg-white rounded-xl px-6">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="py-5 flex items-start gap-5">
                <span className="font-mono text-sm font-semibold text-indigo-600 tabular-nums pt-0.5">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-slate-950">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonials / Proof adjacent to workflow */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <p className="text-xs font-medium text-indigo-700 mb-3">{t.metric}</p>
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3.5 pt-4 border-t border-slate-100">
                <img
                  src={t.avatar}
                  alt={t.name}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover bg-slate-100"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-950">{t.name}</p>
                  <p className="text-xs text-slate-500">
                    {t.role} · {t.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-indigo-300 mb-2">
              One Platform. Every Career Possibility.
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
              Ready to run your career from one intelligent workspace?
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                PDF Resume Analysis
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                Live Voice Visual Studio
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                Skill Roadmaps &amp; Mock Interviews
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateAuth('signup')}
              className="px-5 py-3 text-sm font-semibold text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              Create Free Account
            </button>
            <button
              type="button"
              onClick={handleDemo}
              className="px-5 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              Open Demo Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2 text-slate-900 font-semibold">
            <Compass className="w-4 h-4 text-indigo-600" />
            <span>Careers</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-normal text-slate-500">
              One Platform. Every Career Possibility.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#visual-studio" className="hover:text-slate-900">
              Visual Studio
            </a>
            <a href="#about" className="hover:text-slate-900">
              About
            </a>
            <button
              type="button"
              onClick={() => onNavigateAuth('login')}
              className="hover:text-slate-900"
            >
              Sign In
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
