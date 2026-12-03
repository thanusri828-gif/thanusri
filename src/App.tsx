import { useEffect, useState } from 'react';
import { AuthViews } from './components/AuthViews';
import { DashboardLayout } from './components/DashboardLayout';
import { LandingPage } from './components/LandingPage';
import { api, setAuthToken } from './lib/api';
import type { AppPage, CourseItem, JobListing, UserAccount, UserProfile } from './types';

export default function App() {
  const [page, setPage] = useState<AppPage>('landing');
  const [user, setUser] = useState<UserAccount | null>(null);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);

  useEffect(() => {
    api
      .getCatalog()
      .then((res) => {
        setJobs(res.jobs);
        setCourses(res.courses);
      })
      .catch(() => {
        // Catalog retry happens when needed
      });
  }, []);

  const handleAuthSuccess = (token: string, authenticatedUser: UserAccount) => {
    setAuthToken(token);
    setUser(authenticatedUser);
    setPage('dashboard');
  };

  const handleDemoLogin = async () => {
    const res = await api.demoLogin();
    handleAuthSuccess(res.token, res.user);
  };

  const handleRefreshUser = async () => {
    const res = await api.getMe();
    setUser(res.user);
  };

  const handleUpdateProfile = async (profile: Partial<UserProfile>) => {
    const res = await api.updateProfile(profile);
    setUser(res.user);
  };

  const handleToggleSaveJob = async (jobId: string) => {
    const res = await api.toggleSaveJob(jobId);
    setUser(res.user);
  };

  const handleApplyJob = async (jobId: string) => {
    const res = await api.applyJob(jobId);
    setUser(res.user);
  };

  const handleUpdateCourseProgress = async (courseId: string, progress: number) => {
    const res = await api.updateCourseProgress(courseId, progress);
    setUser(res.user);
  };

  const handleSaveVisualEdit = async (payload: {
    imageUrl: string;
    instruction: string;
    pointX: number;
    pointY: number;
    setAsAvatar: boolean;
  }) => {
    const res = await api.saveVisualEdit(payload);
    setUser(res.user);
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setPage('landing');
  };

  if (page === 'dashboard' && user) {
    return (
      <DashboardLayout
        user={user}
        jobs={jobs}
        courses={courses}
        onRefreshUser={handleRefreshUser}
        onUpdateProfile={handleUpdateProfile}
        onToggleSaveJob={handleToggleSaveJob}
        onApplyJob={handleApplyJob}
        onUpdateCourseProgress={handleUpdateCourseProgress}
        onSaveVisualEdit={handleSaveVisualEdit}
        onLogout={handleLogout}
      />
    );
  }

  if (page === 'login' || page === 'signup' || page === 'forgot-password') {
    return (
      <AuthViews
        mode={page}
        onSwitchMode={(nextMode) => setPage(nextMode)}
        onBackHome={() => setPage('landing')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <LandingPage
      onNavigateAuth={(mode) => setPage(mode)}
      onDemoLogin={handleDemoLogin}
    />
  );
}
