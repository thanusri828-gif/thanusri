import {
  type FunctionDeclaration,
  type LiveServerMessage,
  Modality,
  Type,
} from '@google/genai';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { WebSocket, WebSocketServer } from 'ws';
import {
  ai,
  analyzeResumeWithGemini,
  analyzeSkillGapWithGemini,
  editPointedImageWithNanoBanana,
  evaluateInterviewAnswerWithGemini,
  exploreCareerPathsWithGemini,
  formatGeminiError,
  generateCareerChatReply,
  generateInterviewQuestionsWithGemini,
  scoreJobsWithGemini,
} from './server/gemini.ts';
import {
  authenticateUser,
  createSessionToken,
  DEMO_COURSES,
  DEMO_JOBS,
  getDemoUser,
  getUserById,
  registerUser,
  resetUserPassword,
  updateUserAccount,
  verifySessionToken,
} from './server/store.ts';
import type { UserProfile } from './src/types.ts';

dotenv.config();

interface AuthedRequest extends Request {
  userId?: string;
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const uid = verifySessionToken(token);
  if (!uid) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  const user = getUserById(uid);
  if (!user) {
    res.status(401).json({ error: 'Account not found.' });
    return;
  }
  req.userId = uid;
  next();
}

const editPointedImageTool: FunctionDeclaration = {
  name: 'edit_pointed_image',
  description:
    'Edits ONLY the pointed region of the user image using Nano Banana based on the user spoken instruction and the active pointer coordinates.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      instruction: {
        type: Type.STRING,
        description:
          'Clear visual edit instruction describing exactly how to change the pointed area of the picture.',
      },
      regionLabel: {
        type: Type.STRING,
        description:
          'Short label of the object or area at the pointer (e.g., "jacket", "background wall", "coffee mug").',
      },
    },
    required: ['instruction'],
  },
};

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  app.use(express.json({ limit: '15mb' }));

  // Auth routes
  app.post('/api/auth/register', (req, res) => {
    try {
      const { email, password, fullName } = req.body as {
        email?: string;
        password?: string;
        fullName?: string;
      };
      if (!email || !email.includes('@') || !password || password.length < 6) {
        res.status(400).json({
          error: 'Please provide a valid email and a password of at least 6 characters.',
        });
        return;
      }
      const user = registerUser(email, password, fullName || '');
      const token = createSessionToken(user.id);
      res.status(201).json({ token, user });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Registration failed.';
      res.status(400).json({ error: message });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    try {
      const { email, password } = req.body as { email?: string; password?: string };
      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required.' });
        return;
      }
      const user = authenticateUser(email, password);
      const token = createSessionToken(user.id);
      res.json({ token, user });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid credentials.';
      res.status(401).json({ error: message });
    }
  });

  app.post('/api/auth/demo', (_req, res) => {
    const user = getDemoUser();
    const token = createSessionToken(user.id);
    res.json({ token, user });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const { email, newPassword } = req.body as { email?: string; newPassword?: string };
    if (!email || !newPassword || newPassword.length < 6) {
      res.status(400).json({
        error: 'Provide a registered email and a new password with at least 6 characters.',
      });
      return;
    }
    const ok = resetUserPassword(email, newPassword);
    if (!ok) {
      res.status(404).json({
        error: 'No custom account found with that email (demo accounts cannot be modified).',
      });
      return;
    }
    res.json({ ok: true, message: 'Password updated. You can now log in.' });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    const user = getUserById(req.userId!);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    res.json({ user });
  });

  // Catalog & Workspace Persistence
  app.get('/api/catalog', (_req, res) => {
    res.json({ jobs: DEMO_JOBS, courses: DEMO_COURSES });
  });

  app.put('/api/profile', requireAuth, (req: AuthedRequest, res) => {
    const incoming = req.body as Partial<UserProfile>;
    const updated = updateUserAccount(req.userId!, (user) => {
      user.profile = {
        ...user.profile,
        ...incoming,
        skills: Array.isArray(incoming.skills) ? incoming.skills : user.profile.skills,
        careerInterests: Array.isArray(incoming.careerInterests)
          ? incoming.careerInterests
          : user.profile.careerInterests,
        education: Array.isArray(incoming.education)
          ? incoming.education
          : user.profile.education,
        experience: Array.isArray(incoming.experience)
          ? incoming.experience
          : user.profile.experience,
      };
      user.recentActivities = [
        {
          id: `act-${Date.now()}`,
          title: 'Updated career profile details',
          category: 'Profile',
          timestamp: 'Just now',
        },
        ...user.recentActivities.slice(0, 11),
      ];
    });
    res.json({ user: updated });
  });

  app.post('/api/jobs/:id/toggle-save', requireAuth, (req: AuthedRequest, res) => {
    const jobId = String(req.params.id);
    const updated = updateUserAccount(req.userId!, (user) => {
      const exists = user.savedJobIds.includes(jobId);
      user.savedJobIds = exists
        ? user.savedJobIds.filter((id) => id !== jobId)
        : [...user.savedJobIds, jobId];
      const jobTitle = DEMO_JOBS.find((j) => j.id === jobId)?.title ?? 'job listing';
      user.recentActivities = [
        {
          id: `act-${Date.now()}`,
          title: `${exists ? 'Removed bookmark for' : 'Saved'} ${jobTitle}`,
          category: 'Job',
          timestamp: 'Just now',
        },
        ...user.recentActivities.slice(0, 11),
      ];
    });
    res.json({ user: updated });
  });

  app.post('/api/jobs/:id/apply', requireAuth, (req: AuthedRequest, res) => {
    const jobId = String(req.params.id);
    const updated = updateUserAccount(req.userId!, (user) => {
      if (!user.appliedJobIds.includes(jobId)) {
        user.appliedJobIds = [...user.appliedJobIds, jobId];
      }
      const jobTitle = DEMO_JOBS.find((j) => j.id === jobId)?.title ?? 'role';
      user.recentActivities = [
        {
          id: `act-${Date.now()}`,
          title: `Tracked application for ${jobTitle}`,
          category: 'Job',
          timestamp: 'Just now',
        },
        ...user.recentActivities.slice(0, 11),
      ];
    });
    res.json({ user: updated });
  });

  app.post('/api/courses/:id/progress', requireAuth, (req: AuthedRequest, res) => {
    const courseId = String(req.params.id);
    const { progress } = req.body as { progress?: number };
    const clamped = Math.max(0, Math.min(100, Number(progress ?? 0)));
    const updated = updateUserAccount(req.userId!, (user) => {
      user.courseProgress = { ...user.courseProgress, [courseId]: clamped };
      const courseTitle = DEMO_COURSES.find((c) => c.id === courseId)?.title ?? 'course';
      user.recentActivities = [
        {
          id: `act-${Date.now()}`,
          title: `Updated "${courseTitle}" progress to ${clamped}%`,
          category: 'Skill',
          timestamp: 'Just now',
        },
        ...user.recentActivities.slice(0, 11),
      ];
    });
    res.json({ user: updated });
  });

  app.post('/api/studio/save-edit', requireAuth, (req: AuthedRequest, res) => {
    const { imageUrl, instruction, pointX, pointY, setAsAvatar } = req.body as {
      imageUrl?: string;
      instruction?: string;
      pointX?: number;
      pointY?: number;
      setAsAvatar?: boolean;
    };
    if (!imageUrl || typeof imageUrl !== 'string') {
      res.status(400).json({ error: 'Image URL is required.' });
      return;
    }
    const updated = updateUserAccount(req.userId!, (user) => {
      if (setAsAvatar) {
        user.profile.avatarUrl = imageUrl;
      }
      user.savedVisualEdits = [
        {
          id: `edit-${Date.now()}`,
          title: setAsAvatar ? 'Updated Profile Portrait' : 'Visual Studio Edit',
          instruction: instruction || 'Point-and-speak image refinement',
          pointX: Number(pointX ?? 50),
          pointY: Number(pointY ?? 50),
          imageUrl,
          createdAt: 'Just now',
        },
        ...user.savedVisualEdits.slice(0, 7),
      ];
      user.recentActivities = [
        {
          id: `act-${Date.now()}`,
          title: setAsAvatar
            ? 'Applied Visual Studio portrait to Profile'
            : 'Saved Visual Studio edit',
          category: 'Studio',
          timestamp: 'Just now',
        },
        ...user.recentActivities.slice(0, 11),
      ];
    });
    res.json({ user: updated });
  });

  // AI Career API Routes
  app.post('/api/ai/chat', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { message, history } = req.body as {
        message?: string;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
      };
      if (!message || !message.trim()) {
        res.status(400).json({ error: 'Message is required.' });
        return;
      }
      const reply = await generateCareerChatReply(user.profile, history ?? [], message.trim());
      res.json({ reply });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/resume-analyze', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { targetRole, resumeText, pdfBase64, fileName } = req.body as {
        targetRole?: string;
        resumeText?: string;
        pdfBase64?: string;
        fileName?: string;
      };
      if (!resumeText?.trim() && !pdfBase64) {
        res.status(400).json({ error: 'Please upload a PDF resume or paste resume content.' });
        return;
      }
      const result = await analyzeResumeWithGemini({
        profile: user.profile,
        targetRole: targetRole || user.profile.targetRole,
        resumeText,
        pdfBase64,
      });
      updateUserAccount(req.userId!, (acc) => {
        if (fileName) acc.profile.resumeFileName = fileName;
        acc.recentActivities = [
          {
            id: `act-${Date.now()}`,
            title: `Analyzed resume (${result.atsCompatibility}% ATS compatibility)`,
            category: 'Resume',
            timestamp: 'Just now',
          },
          ...acc.recentActivities.slice(0, 11),
        ];
      });
      res.json({ analysis: result });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/skill-gap', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { targetRole } = req.body as { targetRole?: string };
      const role = targetRole?.trim() || user.profile.targetRole;
      const analysis = await analyzeSkillGapWithGemini(user.profile, role);
      res.json({ analysis });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/career-paths', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { focusArea } = req.body as { focusArea?: string };
      const paths = await exploreCareerPathsWithGemini(user.profile, focusArea || '');
      res.json({ paths });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/interview/questions', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { targetRole, mode } = req.body as {
        targetRole?: string;
        mode?: 'Technical' | 'HR' | 'Mixed';
      };
      const questions = await generateInterviewQuestionsWithGemini(
        user.profile,
        targetRole || user.profile.targetRole,
        mode || 'Mixed'
      );
      res.json({ questions });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/interview/evaluate', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const { targetRole, question, answer } = req.body as {
        targetRole?: string;
        question?: string;
        answer?: string;
      };
      if (!question || !answer?.trim()) {
        res.status(400).json({ error: 'Question and answer are required.' });
        return;
      }
      const feedback = await evaluateInterviewAnswerWithGemini({
        targetRole: targetRole || user.profile.targetRole,
        question,
        answer,
      });
      updateUserAccount(req.userId!, (acc) => {
        acc.recentActivities = [
          {
            id: `act-${Date.now()}`,
            title: `Completed mock interview practice (${feedback.score}% score)`,
            category: 'Interview',
            timestamp: 'Just now',
          },
          ...acc.recentActivities.slice(0, 11),
        ];
      });
      res.json({ feedback });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post('/api/ai/job-match', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = getUserById(req.userId!);
      if (!user) {
        res.status(401).json({ error: 'User not found.' });
        return;
      }
      const scores = await scoreJobsWithGemini(user.profile, DEMO_JOBS);
      res.json({ scores });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Direct Nano Banana Point-and-Edit Endpoint (also callable directly via text/preset)
  app.post('/api/studio/edit-image', async (req, res) => {
    try {
      const { imageBase64, mimeType, instruction, pointX, pointY, regionLabel } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        instruction?: string;
        pointX?: number;
        pointY?: number;
        regionLabel?: string;
      };
      if (!imageBase64 || !instruction?.trim()) {
        res.status(400).json({ error: 'Image data and edit instruction are required.' });
        return;
      }
      const result = await editPointedImageWithNanoBanana({
        imageBase64,
        mimeType: mimeType || 'image/jpeg',
        instruction: instruction.trim(),
        pointX: Number(pointX ?? 50),
        pointY: Number(pointY ?? 50),
        regionLabel,
      });
      res.json(result);
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Gemini Live API WebSocket Bridge (/ws/live-studio)
  const wss = new WebSocketServer({ server, path: '/ws/live-studio' });

  wss.on('connection', async (clientWs: WebSocket) => {
    let latestImageBase64 = '';
    let latestMimeType = 'image/jpeg';
    let latestPoint = { x: 50, y: 50, label: 'center of the image' };
    let session: Awaited<ReturnType<typeof ai.live.connect>> | null = null;
    let isClosing = false;

    const safeSend = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await ai.live.connect({
        model: 'gemini-3.8-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{ functionDeclarations: [editPointedImageTool] }],
          systemInstruction: `You are the Careers Live Visual Studio Director.
The user is looking at an image on their screen (such as a LinkedIn headshot, portfolio workspace photo, or custom uploaded picture) and can click/point at any coordinate on the picture while speaking to you.
When the user asks to change, replace, remove, recolor, restyle, or enhance a part of the picture they are pointing at:
1. Call the \`edit_pointed_image\` tool right away with a crisp, specific instruction describing the change at the pointed location.
2. Speak naturally and concisely to confirm what you are changing while the edit runs.
If they just ask a question about their headshot or photo composition, give helpful, direct visual branding advice.`,
        },
        callbacks: {
          onopen: () => {
            safeSend({ type: 'ready' });
          },
          onmessage: async (message: LiveServerMessage) => {
            if (isClosing) return;
            const content = message.serverContent;

            if (content?.inputTranscription?.text) {
              safeSend({
                type: 'input_transcript',
                text: content.inputTranscription.text,
              });
            }
            if (content?.outputTranscription?.text) {
              safeSend({
                type: 'output_transcript',
                text: content.outputTranscription.text,
              });
            }

            for (const part of content?.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend({ type: 'audio', data: part.inlineData.data });
              }
            }

            if (content?.interrupted) {
              safeSend({ type: 'interrupted' });
            }

            for (const call of message.toolCall?.functionCalls ?? []) {
              if (call.name === 'edit_pointed_image') {
                const args = (call.args ?? {}) as {
                  instruction?: string;
                  regionLabel?: string;
                };
                const instruction = args.instruction || 'Enhance the pointed area naturally';
                const regionLabel = args.regionLabel || latestPoint.label;

                safeSend({
                  type: 'edit_started',
                  instruction,
                  x: latestPoint.x,
                  y: latestPoint.y,
                });

                if (!latestImageBase64) {
                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          success: false,
                          error: 'No image frame received yet.',
                        },
                      },
                    ],
                  });
                  safeSend({
                    type: 'studio_error',
                    message: 'Load or select an image first before requesting a visual edit.',
                  });
                  continue;
                }

                try {
                  const edited = await editPointedImageWithNanoBanana({
                    imageBase64: latestImageBase64,
                    mimeType: latestMimeType,
                    instruction,
                    pointX: latestPoint.x,
                    pointY: latestPoint.y,
                    regionLabel,
                  });

                  // Update latest image reference so follow-up edits build on the new result
                  const match = edited.imageUrl.match(/^data:([^;]+);base64,(.+)$/);
                  if (match) {
                    latestMimeType = match[1];
                    latestImageBase64 = match[2];
                  }

                  safeSend({
                    type: 'studio_edit_result',
                    imageUrl: edited.imageUrl,
                    instruction,
                    x: latestPoint.x,
                    y: latestPoint.y,
                    modelNote: edited.modelNote,
                  });

                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          success: true,
                          appliedEdit: instruction,
                          coordinates: `${Math.round(latestPoint.x)}%, ${Math.round(latestPoint.y)}%`,
                        },
                      },
                    ],
                  });
                } catch (err) {
                  const formatted = formatGeminiError(err);
                  safeSend({
                    type: 'studio_error',
                    message: formatted.message,
                  });
                  session?.sendToolResponse({
                    functionResponses: [
                      {
                        id: call.id,
                        name: call.name,
                        response: {
                          success: false,
                          error: formatted.message,
                        },
                      },
                    ],
                  });
                }
              }
            }
          },
          onerror: (err: unknown) => {
            const formatted = formatGeminiError(err);
            safeSend({ type: 'studio_error', message: formatted.message });
          },
          onclose: () => {
            safeSend({ type: 'closed' });
          },
        },
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      safeSend({ type: 'studio_error', message: formatted.message });
      clientWs.close();
      return;
    }

    clientWs.on('message', (rawData) => {
      if (!session || isClosing) return;
      try {
        const msg = JSON.parse(rawData.toString()) as {
          type?: string;
          audio?: string;
          imageBase64?: string;
          mimeType?: string;
          x?: number;
          y?: number;
          label?: string;
          text?: string;
        };

        if (msg.type === 'audio' && msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.type === 'image' && msg.imageBase64) {
          latestImageBase64 = msg.imageBase64;
          latestMimeType = msg.mimeType || 'image/jpeg';
          session.sendRealtimeInput({
            video: { data: latestImageBase64, mimeType: latestMimeType },
          });
        } else if (msg.type === 'pointer' && typeof msg.x === 'number' && typeof msg.y === 'number') {
          latestPoint = {
            x: msg.x,
            y: msg.y,
            label: msg.label || `point (${Math.round(msg.x)}%, ${Math.round(msg.y)}%)`,
          };
          session.sendRealtimeInput({
            text: `[Pointer Update] The user is now pointing at ${Math.round(msg.x)}% from left, ${Math.round(msg.y)}% from top on the image.`,
          });
        } else if (msg.type === 'text' && msg.text) {
          session.sendRealtimeInput({
            text: `${msg.text} (User pointer is at ${Math.round(latestPoint.x)}% from left, ${Math.round(latestPoint.y)}% from top.)`,
          });
        }
      } catch {
        // Ignore malformed frame
      }
    });

    clientWs.on('close', () => {
      isClosing = true;
      try {
        session?.close();
      } catch {
        // Ignore close errors
      }
    });
  });

  // Vite dev middleware or production static build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  server.listen(port, '0.0.0.0', () => {
    console.log(`Careers server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Careers server:', err);
  process.exit(1);
});
