export type AppPage =
  | 'landing'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'dashboard';

export type DashboardTab =
  | 'overview'
  | 'assistant'
  | 'visual-studio'
  | 'resume'
  | 'explorer'
  | 'skill-gap'
  | 'jobs'
  | 'interview'
  | 'learning'
  | 'profile'
  | 'settings';

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  summary: string;
}

export interface UserProfile {
  fullName: string;
  headline: string;
  avatarUrl: string;
  targetRole: string;
  preferredLocation: string;
  experienceLevel: 'Student' | 'Fresh Graduate' | 'Mid-Level' | 'Senior' | 'Career Switcher';
  careerGoals: string;
  skills: string[];
  careerInterests: string[];
  education: EducationItem[];
  experience: ExperienceItem[];
  resumeFileName?: string;
  resumeSummary?: string;
}

export interface UserAccount {
  id: string;
  email: string;
  isDemo: boolean;
  profile: UserProfile;
  savedJobIds: string[];
  appliedJobIds: string[];
  courseProgress: Record<string, number>;
  recentActivities: ActivityRecord[];
  upcomingInterviews: InterviewReminder[];
  savedVisualEdits: VisualEditRecord[];
}

export interface ActivityRecord {
  id: string;
  title: string;
  category: 'Resume' | 'Interview' | 'Skill' | 'Job' | 'Studio' | 'Profile';
  timestamp: string;
}

export interface InterviewReminder {
  id: string;
  company: string;
  role: string;
  dateLabel: string;
  format: string;
}

export interface VisualEditRecord {
  id: string;
  title: string;
  instruction: string;
  pointX: number;
  pointY: number;
  imageUrl: string;
  createdAt: string;
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  workType: 'Remote' | 'Hybrid' | 'On-site';
  experienceLevel: 'Entry Level' | 'Mid-Level' | 'Senior';
  salaryRange: string;
  requiredSkills: string[];
  description: string;
  applyUrl: string;
  postedAgo: string;
  isDemo: boolean;
  aiMatchScore?: number;
  aiMatchReason?: string;
}

export interface CourseItem {
  id: string;
  title: string;
  provider: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  skillsCovered: string[];
  certification: string;
  projectIdea: string;
  isDemo: boolean;
}

export interface ResumeAnalysisResult {
  overallScore: number;
  atsCompatibility: number;
  structureScore: number;
  impactScore: number;
  summary: string;
  strengths: string[];
  missingSkills: string[];
  recommendedKeywords: string[];
  improvements: Array<{
    section: string;
    issue: string;
    suggestion: string;
  }>;
}

export interface SkillGapResult {
  targetRole: string;
  readinessPercentage: number;
  summary: string;
  skillMatrix: Array<{
    skill: string;
    currentLevel: number;
    requiredLevel: number;
    status: 'Met' | 'Partial' | 'Missing';
  }>;
  missingSkills: string[];
  roadmap: Array<{
    phase: string;
    focus: string;
    courseRecommendation: string;
    projectRecommendation: string;
    estimatedWeeks: number;
  }>;
}

export interface CareerPathResult {
  roleTitle: string;
  industry: string;
  fitScore: number;
  salaryRange: string;
  demandTrend: string;
  summary: string;
  qualifications: string[];
  technicalSkills: string[];
  softSkills: string[];
  progression: Array<{
    stage: string;
    title: string;
    yearsRange: string;
    milestone: string;
  }>;
}

export interface InterviewQuestionItem {
  id: string;
  question: string;
  type: 'Technical' | 'HR' | 'Behavioral';
  focusArea: string;
  guidance: string;
}

export interface InterviewFeedbackResult {
  score: number;
  strengths: string[];
  communicationFeedback: string[];
  improvedAnswer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
