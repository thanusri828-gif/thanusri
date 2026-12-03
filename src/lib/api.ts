import type {
  CareerPathResult,
  CourseItem,
  InterviewFeedbackResult,
  InterviewQuestionItem,
  JobListing,
  ResumeAnalysisResult,
  SkillGapResult,
  UserAccount,
  UserProfile,
} from '../types';

let memoryToken: string | null = null;

export function setAuthToken(token: string | null) {
  memoryToken = token;
}

export function getAuthToken(): string | null {
  return memoryToken;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }
  const res = await fetch(url, { ...options, headers });
  const text = await res.text();
  let parsed: unknown = {};
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    parsed = { error: text || 'Invalid server response' };
  }
  if (!res.ok) {
    const errMsg =
      typeof parsed === 'object' && parsed !== null && 'error' in parsed
        ? String((parsed as { error: unknown }).error)
        : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return parsed as T;
}

export const api = {
  register: (payload: { email: string; password: string; fullName: string }) =>
    apiFetch<{ token: string; user: UserAccount }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiFetch<{ token: string; user: UserAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoLogin: () =>
    apiFetch<{ token: string; user: UserAccount }>('/api/auth/demo', {
      method: 'POST',
    }),

  resetPassword: (payload: { email: string; newPassword: string }) =>
    apiFetch<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => apiFetch<{ user: UserAccount }>('/api/auth/me'),

  getCatalog: () =>
    apiFetch<{ jobs: JobListing[]; courses: CourseItem[] }>('/api/catalog'),

  updateProfile: (profile: Partial<UserProfile>) =>
    apiFetch<{ user: UserAccount }>('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profile),
    }),

  toggleSaveJob: (jobId: string) =>
    apiFetch<{ user: UserAccount }>(`/api/jobs/${encodeURIComponent(jobId)}/toggle-save`, {
      method: 'POST',
    }),

  applyJob: (jobId: string) =>
    apiFetch<{ user: UserAccount }>(`/api/jobs/${encodeURIComponent(jobId)}/apply`, {
      method: 'POST',
    }),

  updateCourseProgress: (courseId: string, progress: number) =>
    apiFetch<{ user: UserAccount }>(`/api/courses/${encodeURIComponent(courseId)}/progress`, {
      method: 'POST',
      body: JSON.stringify({ progress }),
    }),

  saveVisualEdit: (payload: {
    imageUrl: string;
    instruction: string;
    pointX: number;
    pointY: number;
    setAsAvatar?: boolean;
  }) =>
    apiFetch<{ user: UserAccount }>('/api/studio/save-edit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  chat: (payload: {
    message: string;
    history: Array<{ role: 'user' | 'model'; text: string }>;
  }) =>
    apiFetch<{ reply: string }>('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  analyzeResume: (payload: {
    targetRole: string;
    resumeText?: string;
    pdfBase64?: string;
    fileName?: string;
  }) =>
    apiFetch<{ analysis: ResumeAnalysisResult }>('/api/ai/resume-analyze', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  analyzeSkillGap: (targetRole: string) =>
    apiFetch<{ analysis: SkillGapResult }>('/api/ai/skill-gap', {
      method: 'POST',
      body: JSON.stringify({ targetRole }),
    }),

  exploreCareerPaths: (focusArea: string) =>
    apiFetch<{ paths: CareerPathResult[] }>('/api/ai/career-paths', {
      method: 'POST',
      body: JSON.stringify({ focusArea }),
    }),

  generateInterviewQuestions: (targetRole: string, mode: 'Technical' | 'HR' | 'Mixed') =>
    apiFetch<{ questions: InterviewQuestionItem[] }>('/api/ai/interview/questions', {
      method: 'POST',
      body: JSON.stringify({ targetRole, mode }),
    }),

  evaluateInterviewAnswer: (payload: {
    targetRole: string;
    question: string;
    answer: string;
  }) =>
    apiFetch<{ feedback: InterviewFeedbackResult }>('/api/ai/interview/evaluate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  scoreJobs: () =>
    apiFetch<{
      scores: Array<{ id: string; aiMatchScore: number; aiMatchReason: string }>;
    }>('/api/ai/job-match', {
      method: 'POST',
    }),

  editPointedImage: (payload: {
    imageBase64: string;
    mimeType: string;
    instruction: string;
    pointX: number;
    pointY: number;
    regionLabel?: string;
  }) =>
    apiFetch<{ imageUrl: string; modelNote: string }>('/api/studio/edit-image', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export async function imageSrcToBase64(
  src: string
): Promise<{ base64: string; mimeType: string }> {
  if (src.startsWith('data:')) {
    const match = src.match(/^data:([^;]+);base64,(.+)$/);
    if (match) {
      return { mimeType: match[1], base64: match[2] };
    }
  }
  const response = await fetch(src);
  const blob = await response.blob();
  const mimeType = blob.type || 'image/jpeg';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve({
        mimeType,
        base64: commaIdx >= 0 ? result.slice(commaIdx + 1) : result,
      });
    };
    reader.onerror = () => reject(new Error('Failed to encode image.'));
    reader.readAsDataURL(blob);
  });
}
