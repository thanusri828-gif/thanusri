import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { CourseItem, JobListing, UserAccount, UserProfile } from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.resolve(DATA_DIR, 'careers-store.json');

interface StoredUserRecord extends UserAccount {
  passwordHash?: string;
  passwordSalt?: string;
}

interface StoreShape {
  users: Record<string, StoredUserRecord>;
  emailToId: Record<string, string>;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

export const SAMPLE_IMAGES = {
  workspace: '/src/assets/images/hero_career_workspace_1796277289540.jpg',
  headshot: '/src/assets/images/studio_headshot_sample_1796277290729.jpg',
  desk: '/src/assets/images/studio_portfolio_desk_1796277290533.jpg',
  mentor1: '/src/assets/images/avatar_mentor_1_1796277290002.jpg',
  mentor2: '/src/assets/images/avatar_mentor_2_1796277290741.jpg',
};

export const DEMO_JOBS: JobListing[] = [
  {
    id: 'job-1',
    title: 'Product Engineer (Full-Stack TypeScript)',
    company: 'Linearity Labs',
    location: 'San Francisco, CA',
    workType: 'Hybrid',
    experienceLevel: 'Mid-Level',
    salaryRange: '$145k – $180k',
    requiredSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'System Design'],
    description:
      'Build fast, responsive customer-facing workflows and AI-assisted productivity tools with end-to-end ownership from schema design to motion polish.',
    applyUrl: 'https://example.com/jobs/product-engineer-linearity',
    postedAgo: '2 days ago',
    isDemo: true,
  },
  {
    id: 'job-2',
    title: 'Associate AI Applications Engineer',
    company: 'Northstar Systems',
    location: 'Remote (US & Canada)',
    workType: 'Remote',
    experienceLevel: 'Entry Level',
    salaryRange: '$115k – $140k',
    requiredSkills: ['TypeScript', 'Python', 'LLM Prompting', 'REST APIs', 'React'],
    description:
      'Design and ship multimodal AI features, structured extraction pipelines, and evaluation harnesses alongside senior product engineers.',
    applyUrl: 'https://example.com/jobs/ai-applications-northstar',
    postedAgo: '4 days ago',
    isDemo: true,
  },
  {
    id: 'job-3',
    title: 'Frontend Architecture Engineer',
    company: 'Vellum Cloud',
    location: 'New York, NY',
    workType: 'Hybrid',
    experienceLevel: 'Senior',
    salaryRange: '$170k – $210k',
    requiredSkills: ['React', 'TypeScript', 'Tailwind CSS', 'WebSockets', 'Accessibility'],
    description:
      'Lead our design system, real-time collaborative canvas, and performance telemetry across enterprise dashboards.',
    applyUrl: 'https://example.com/jobs/frontend-architect-vellum',
    postedAgo: '1 week ago',
    isDemo: true,
  },
  {
    id: 'job-4',
    title: 'Junior Software Developer – Career Tech',
    company: 'HarborWork',
    location: 'Austin, TX',
    workType: 'On-site',
    experienceLevel: 'Entry Level',
    salaryRange: '$95k – $118k',
    requiredSkills: ['JavaScript', 'React', 'SQL', 'Git', 'Testing'],
    description:
      'Collaborate in small product squads to craft candidate assessment experiences, analytics reports, and employer dashboards.',
    applyUrl: 'https://example.com/jobs/junior-dev-harborwork',
    postedAgo: '5 days ago',
    isDemo: true,
  },
  {
    id: 'job-5',
    title: 'Solutions Engineer – Developer Platform',
    company: 'Arcadia Data',
    location: 'Seattle, WA',
    workType: 'Remote',
    experienceLevel: 'Mid-Level',
    salaryRange: '$135k – $165k',
    requiredSkills: ['TypeScript', 'APIs', 'Cloud Architecture', 'Communication', 'SQL'],
    description:
      'Partner with technical founders and enterprise engineering teams to prototype integrations and guide production architecture.',
    applyUrl: 'https://example.com/jobs/solutions-engineer-arcadia',
    postedAgo: '3 days ago',
    isDemo: true,
  },
  {
    id: 'job-6',
    title: 'UX Engineer – Design Systems',
    company: 'Kestrel Studio',
    location: 'London, UK',
    workType: 'Hybrid',
    experienceLevel: 'Mid-Level',
    salaryRange: '£80k – £102k',
    requiredSkills: ['React', 'CSS Architecture', 'Motion Design', 'Figma', 'TypeScript'],
    description:
      'Bridge visual craft and production engineering with accessible primitives, micro-interactions, and responsive typography.',
    applyUrl: 'https://example.com/jobs/ux-engineer-kestrel',
    postedAgo: '6 days ago',
    isDemo: true,
  },
];

export const DEMO_COURSES: CourseItem[] = [
  {
    id: 'course-1',
    title: 'Production TypeScript & Full-Stack Architecture',
    provider: 'Careers Academy (Demo)',
    duration: '6 weeks · 18 hrs',
    level: 'Intermediate',
    skillsCovered: ['TypeScript', 'Node.js', 'API Security', 'PostgreSQL'],
    certification: 'Full-Stack Systems Certificate',
    projectIdea: 'Build an authenticated multi-tenant career tracker with typed REST endpoints.',
    isDemo: true,
  },
  {
    id: 'course-2',
    title: 'Applied Multimodal AI & Real-Time Streaming',
    provider: 'Careers Academy (Demo)',
    duration: '4 weeks · 14 hrs',
    level: 'Intermediate',
    skillsCovered: ['Gemini API', 'WebSockets', 'Structured JSON', 'Voice Streaming'],
    certification: 'AI Product Builder Credential',
    projectIdea: 'Create a voice-driven visual editor combining WebRTC/WebSocket audio and image editing.',
    isDemo: true,
  },
  {
    id: 'course-3',
    title: 'System Design & Technical Interview Mastery',
    provider: 'Careers Academy (Demo)',
    duration: '5 weeks · 15 hrs',
    level: 'Advanced',
    skillsCovered: ['Distributed Systems', 'Caching', 'Database Indexing', 'Communication'],
    certification: 'Senior Readiness Badge',
    projectIdea: 'Author 3 end-to-end architecture RFCs with latency budgets and failure models.',
    isDemo: true,
  },
  {
    id: 'course-4',
    title: 'Accessible Design Systems with React & Tailwind',
    provider: 'Careers Academy (Demo)',
    duration: '3 weeks · 10 hrs',
    level: 'Beginner',
    skillsCovered: ['React', 'Tailwind CSS', 'WCAG AA', 'Motion Design'],
    certification: 'UI Craft Specialist',
    projectIdea: 'Ship a keyboard-navigable component library with dark/light contrast verification.',
    isDemo: true,
  },
];

function createDefaultProfile(name: string): UserProfile {
  return {
    fullName: name,
    headline: 'Product-Minded Software Engineer · Exploring AI & Full-Stack Roles',
    avatarUrl: SAMPLE_IMAGES.headshot,
    targetRole: 'Product Engineer (Full-Stack TypeScript)',
    preferredLocation: 'San Francisco, CA or Remote',
    experienceLevel: 'Mid-Level',
    careerGoals:
      'Transition into a high-impact Product Engineer role building intelligent developer and workflow tools within the next 90 days.',
    skills: ['TypeScript', 'React', 'Node.js', 'Tailwind CSS', 'REST APIs', 'SQL', 'Git'],
    careerInterests: ['AI Applications', 'Developer Tools', 'Design Systems', 'Product Strategy'],
    education: [
      {
        id: 'edu-1',
        institution: 'University of Washington',
        degree: 'B.S. in Computer Science',
        period: '2019 – 2023',
      },
    ],
    experience: [
      {
        id: 'exp-1',
        company: 'BrightPath Software (Demo)',
        role: 'Software Engineer',
        period: '2023 – Present',
        summary:
          'Built React + TypeScript analytics views, reduced page load latency by 32%, and collaborated on customer onboarding flows.',
      },
    ],
    resumeFileName: 'Alex_Morgan_Product_Engineer_Demo.pdf',
    resumeSummary:
      'Full-stack software engineer with 2+ years shipping React, TypeScript, and Node.js applications with a strong focus on UX polish and API reliability.',
  };
}

function createDemoUser(): StoredUserRecord {
  return {
    id: 'demo-user-alex',
    email: 'alex.morgan@careers.demo',
    isDemo: true,
    profile: createDefaultProfile('Alex Morgan'),
    savedJobIds: ['job-1', 'job-2'],
    appliedJobIds: ['job-4'],
    courseProgress: {
      'course-1': 72,
      'course-2': 45,
      'course-3': 20,
      'course-4': 100,
    },
    recentActivities: [
      {
        id: 'act-1',
        title: 'Completed Accessible Design Systems module (Demo)',
        category: 'Skill',
        timestamp: 'Today · 10:20 AM',
      },
      {
        id: 'act-2',
        title: 'Bookmarked Product Engineer at Linearity Labs (Demo)',
        category: 'Job',
        timestamp: 'Yesterday · 4:15 PM',
      },
      {
        id: 'act-3',
        title: 'Uploaded Alex_Morgan_Product_Engineer_Demo.pdf',
        category: 'Resume',
        timestamp: '2 days ago',
      },
    ],
    upcomingInterviews: [
      {
        id: 'int-1',
        company: 'HarborWork (Demo)',
        role: 'Junior Software Developer',
        dateLabel: 'Thu, Dec 5 · 11:00 AM',
        format: 'Technical + Architecture Walkthrough',
      },
      {
        id: 'int-2',
        company: 'Northstar Systems (Demo)',
        role: 'Associate AI Applications Engineer',
        dateLabel: 'Mon, Dec 9 · 2:30 PM',
        format: 'Hiring Manager Behavioral Screen',
      },
    ],
    savedVisualEdits: [],
  };
}

let storeCache: StoreShape | null = null;

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StoreShape {
  if (storeCache) return storeCache;
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreShape;
      if (parsed && parsed.users && parsed.emailToId) {
        if (!parsed.users['demo-user-alex']) {
          const demo = createDemoUser();
          parsed.users[demo.id] = demo;
          parsed.emailToId[demo.email] = demo.id;
        }
        storeCache = parsed;
        return storeCache;
      }
    } catch {
      // Fall back to fresh store
    }
  }
  const demo = createDemoUser();
  storeCache = {
    users: { [demo.id]: demo },
    emailToId: { [demo.email]: demo.id },
  };
  saveStore(storeCache);
  return storeCache;
}

function saveStore(store: StoreShape) {
  storeCache = store;
  ensureDataDir();
  const resolved = path.resolve(DB_FILE);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  fs.writeFileSync(resolved, JSON.stringify(store, null, 2), 'utf8');
}

function sanitizeUser(record: StoredUserRecord): UserAccount {
  const { passwordHash: _h, passwordSalt: _s, ...publicUser } = record;
  return publicUser;
}

export function hashPassword(password: string, existingSalt?: string) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      uid: string;
      exp: number;
    };
    if (!decoded.uid || Date.now() > decoded.exp) return null;
    return decoded.uid;
  } catch {
    return null;
  }
}

export function getDemoUser(): UserAccount {
  const store = loadStore();
  return sanitizeUser(store.users['demo-user-alex']);
}

export function registerUser(emailRaw: string, password: string, fullName: string): UserAccount {
  const store = loadStore();
  const email = emailRaw.trim().toLowerCase();
  if (store.emailToId[email]) {
    throw new Error('An account with this email already exists.');
  }
  const id = `user-${crypto.randomUUID()}`;
  const { salt, hash } = hashPassword(password);
  const record: StoredUserRecord = {
    id,
    email,
    isDemo: false,
    passwordHash: hash,
    passwordSalt: salt,
    profile: createDefaultProfile(fullName.trim() || 'Career Builder'),
    savedJobIds: [],
    appliedJobIds: [],
    courseProgress: {
      'course-1': 0,
      'course-2': 0,
      'course-3': 0,
      'course-4': 0,
    },
    recentActivities: [
      {
        id: `act-${Date.now()}`,
        title: 'Created Careers workspace account',
        category: 'Profile',
        timestamp: 'Just now',
      },
    ],
    upcomingInterviews: [],
    savedVisualEdits: [],
  };
  store.users[id] = record;
  store.emailToId[email] = id;
  saveStore(store);
  return sanitizeUser(record);
}

export function authenticateUser(emailRaw: string, password: string): UserAccount {
  const store = loadStore();
  const email = emailRaw.trim().toLowerCase();
  const id = store.emailToId[email];
  if (!id) {
    throw new Error('Invalid email or password.');
  }
  const user = store.users[id];
  if (!user || !user.passwordHash || !user.passwordSalt) {
    throw new Error('Use Demo Sign-In for the pre-configured demo account, or sign up with your own email.');
  }
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    throw new Error('Invalid email or password.');
  }
  return sanitizeUser(user);
}

export function resetUserPassword(emailRaw: string, newPassword: string): boolean {
  const store = loadStore();
  const email = emailRaw.trim().toLowerCase();
  const id = store.emailToId[email];
  if (!id) return false;
  const user = store.users[id];
  if (!user || user.isDemo) return false;
  const { salt, hash } = hashPassword(newPassword);
  user.passwordSalt = salt;
  user.passwordHash = hash;
  saveStore(store);
  return true;
}

export function getUserById(userId: string): UserAccount | null {
  const store = loadStore();
  const user = store.users[userId];
  return user ? sanitizeUser(user) : null;
}

export function updateUserAccount(
  userId: string,
  updater: (user: StoredUserRecord) => void
): UserAccount | null {
  const store = loadStore();
  const user = store.users[userId];
  if (!user) return null;
  updater(user);
  saveStore(store);
  return sanitizeUser(user);
}
