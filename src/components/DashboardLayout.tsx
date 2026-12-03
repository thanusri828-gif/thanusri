import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Compass,
  Crosshair,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Mic,
  Settings,
  Target,
  User,
  X,
} from 'lucide-react';
import type { CourseItem, DashboardTab, JobListing, UserAccount, UserProfile } from '../types';
import { AssistantPanel } from './AssistantPanel';
import { CareerExplorerPanel } from './CareerExplorerPanel';
import { InterviewPrepPanel } from './InterviewPrepPanel';
import { JobsPanel } from './JobsPanel';
import { LearningHubPanel } from './LearningHubPanel';
import { OverviewPanel } from './OverviewPanel';
import { ProfileSettingsPanel } from './ProfileSettingsPanel';
import { ResumeAnalyzerPanel } from './ResumeAnalyzerPanel';
import { SkillGapPanel } from './SkillGapPanel';
import { VisualBrandStudio } from './VisualBrandStudio';

interface DashboardLayoutProps {
  user: UserAccount;
  jobs: JobListing[];
  courses: CourseItem[];
  onRefreshUser: () => Promise<void>;
  onUpdateProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onToggleSaveJob: (jobId: string) => Promise<void>;
  onApplyJob: (jobId: string) => Promise<void>;
  onUpdateCourseProgress: (courseId: string, progress: number) => Promise<void>;
  onSaveVisualEdit: (payload: {
    imageUrl: string;
    instruction: string;
    pointX: number;
    pointY: number;
    setAsAvatar: boolean;
  }) => Promise<void>;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Career Assistant', icon: MessageSquare },
  { id: 'visual-studio', label: 'Visual Brand Studio', icon: Crosshair },
  { id: 'resume', label: 'Resume Analyzer', icon: FileText },
  { id: 'explorer', label: 'Career Explorer', icon: Compass },
  { id: 'skill-gap', label: 'Skill Gap Analyzer', icon: Target },
  { id: 'jobs', label: 'Find Jobs', icon: Briefcase },
  { id: 'interview', label: 'Interview Preparation', icon: Mic },
  { id: 'learning', label: 'Learning Hub', icon: BookOpen },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  user,
  jobs,
  courses,
  onRefreshUser,
  onUpdateProfile,
  onToggleSaveJob,
  onApplyJob,
  onUpdateCourseProgress,
  onSaveVisualEdit,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = NAV_ITEMS.find((i) => i.id === activeTab) ?? NAV_ITEMS[0];

  const selectTab = (tab: DashboardTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewPanel
            user={user}
            jobs={jobs}
            onNavigateTab={selectTab}
            onToggleSaveJob={onToggleSaveJob}
          />
        );
      case 'assistant':
        return <AssistantPanel profile={user.profile} />;
      case 'visual-studio':
        return (
          <VisualBrandStudio
            canSaveToProfile
            onSaveToProfile={onSaveVisualEdit}
          />
        );
      case 'resume':
        return (
          <ResumeAnalyzerPanel
            profile={user.profile}
            onAnalysisComplete={onRefreshUser}
          />
        );
      case 'explorer':
        return <CareerExplorerPanel profile={user.profile} />;
      case 'skill-gap':
        return <SkillGapPanel profile={user.profile} />;
      case 'jobs':
        return (
          <JobsPanel
            user={user}
            jobs={jobs}
            onToggleSave={onToggleSaveJob}
            onApplyJob={onApplyJob}
          />
        );
      case 'interview':
        return (
          <InterviewPrepPanel
            profile={user.profile}
            onPracticeComplete={onRefreshUser}
          />
        );
      case 'learning':
        return (
          <LearningHubPanel
            user={user}
            courses={courses}
            onUpdateProgress={onUpdateCourseProgress}
          />
        );
      case 'profile':
        return (
          <ProfileSettingsPanel
            mode="profile"
            user={user}
            onSaveProfile={onUpdateProfile}
            onNavigateTab={selectTab}
            onLogout={onLogout}
          />
        );
      case 'settings':
        return (
          <ProfileSettingsPanel
            mode="settings"
            user={user}
            onSaveProfile={onUpdateProfile}
            onNavigateTab={selectTab}
            onLogout={onLogout}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 flex items-center gap-2.5 border-b border-slate-200">
          <Compass className="w-5 h-5 text-indigo-600" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-950">
            Careers
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left whitespace-nowrap ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-indigo-600' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 hover:text-rose-700 hover:bg-rose-50/60 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600" />
                <span className="font-display text-lg font-bold text-slate-950">
                  Careers
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors text-left ${
                      active
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>Careers</span>
              <span aria-hidden="true" className="mx-2 text-slate-300">
                /
              </span>
              <span className="font-semibold text-slate-950">{activeNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => selectTab('profile')}
            className="flex items-center gap-2.5 shrink-0 hover:bg-slate-50 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            <img
              src={user.profile.avatarUrl}
              alt={user.profile.fullName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover bg-slate-100 border border-slate-200"
            />
            <span className="hidden sm:inline text-sm font-medium text-slate-800 max-w-[160px] truncate">
              {user.profile.fullName}
            </span>
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
