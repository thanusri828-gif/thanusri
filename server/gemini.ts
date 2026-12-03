import { GoogleGenAI, Type } from '@google/genai';
import type {
  CareerPathResult,
  InterviewFeedbackResult,
  InterviewQuestionItem,
  JobListing,
  ResumeAnalysisResult,
  SkillGapResult,
  UserProfile,
} from '../src/types.ts';

export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message:
        'Quota or billing limit reached for this Gemini model. If using Nano Banana image editing, select a billing-enabled API key in Settings > Secrets.',
    };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return {
      status: 403,
      message:
        'Gemini API key is missing, invalid, or lacks permission for this model. Check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 404,
      message: `Requested Gemini model was not found: ${raw}`,
    };
  }
  return {
    status: 500,
    message: raw || 'Upstream Gemini request failed.',
  };
}

export async function generateCareerChatReply(
  profile: UserProfile,
  history: Array<{ role: 'user' | 'model'; text: string }>,
  message: string
): Promise<string> {
  const chat = ai.chats.create({
    model: 'gemini-4-hydrogen',
    history: history.map((h) => ({ role: h.role, parts: [{ text: h.text }] })),
    config: {
      systemInstruction: `You are Careers Assistant, a practical, candid, senior career coach inside the Careers operating system.
Personalize advice to this user profile:
- Name: ${profile.fullName}
- Experience level: ${profile.experienceLevel}
- Target role: ${profile.targetRole}
- Preferred location: ${profile.preferredLocation}
- Current skills: ${profile.skills.join(', ')}
- Career goals: ${profile.careerGoals}
Keep responses structured, concrete, and actionable with bullet points where helpful.`,
    },
  });
  const response = await chat.sendMessage({ message });
  return response.text ?? 'I could not generate a response right now. Please try again.';
}

export async function analyzeResumeWithGemini(params: {
  profile: UserProfile;
  targetRole: string;
  resumeText?: string;
  pdfBase64?: string;
}): Promise<ResumeAnalysisResult> {
  const parts: Array<
    { text: string } | { inlineData: { mimeType: string; data: string } }
  > = [];

  if (params.pdfBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: params.pdfBase64,
      },
    });
  }

  parts.push({
    text: `Analyze this resume for the target role "${params.targetRole}".
Candidate profile context: ${params.profile.experienceLevel}, existing skills: ${params.profile.skills.join(', ')}.
${params.resumeText ? `\nResume text:\n${params.resumeText}` : ''}
Evaluate ATS compatibility, formatting/structure clarity, quantified impact, missing skills, and keyword optimization. Be honest and specific.`,
  });

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: { parts },
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER },
          atsCompatibility: { type: Type.INTEGER },
          structureScore: { type: Type.INTEGER },
          impactScore: { type: Type.INTEGER },
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                section: { type: Type.STRING },
                issue: { type: Type.STRING },
                suggestion: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as ResumeAnalysisResult;
}

export async function analyzeSkillGapWithGemini(
  profile: UserProfile,
  targetRole: string
): Promise<SkillGapResult> {
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Compare the candidate's current skills against the target role "${targetRole}".
Candidate skills: ${profile.skills.join(', ')}
Experience level: ${profile.experienceLevel}
Career goals: ${profile.careerGoals}
Return proficiency ratings (0-100) for 6-8 core skills required for "${targetRole}", identify missing skills, and build a 3-phase development roadmap with concrete course topics and portfolio projects.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          targetRole: { type: Type.STRING },
          readinessPercentage: { type: Type.INTEGER },
          summary: { type: Type.STRING },
          skillMatrix: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                currentLevel: { type: Type.INTEGER },
                requiredLevel: { type: Type.INTEGER },
                status: { type: Type.STRING },
              },
            },
          },
          missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          roadmap: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                phase: { type: Type.STRING },
                focus: { type: Type.STRING },
                courseRecommendation: { type: Type.STRING },
                projectRecommendation: { type: Type.STRING },
                estimatedWeeks: { type: Type.INTEGER },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as SkillGapResult;
}

export async function exploreCareerPathsWithGemini(
  profile: UserProfile,
  focusArea: string
): Promise<CareerPathResult[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Suggest 3 distinct, realistic career paths tailored to this user and focus area "${focusArea || profile.careerInterests.join(', ')}".
Profile: ${profile.experienceLevel}, skills: ${profile.skills.join(', ')}, target role: ${profile.targetRole}, location: ${profile.preferredLocation}.
Include realistic salary ranges, qualifications, technical & soft skills, and a 3-stage career progression roadmap for each path.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            roleTitle: { type: Type.STRING },
            industry: { type: Type.STRING },
            fitScore: { type: Type.INTEGER },
            salaryRange: { type: Type.STRING },
            demandTrend: { type: Type.STRING },
            summary: { type: Type.STRING },
            qualifications: { type: Type.ARRAY, items: { type: Type.STRING } },
            technicalSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            softSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
            progression: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stage: { type: Type.STRING },
                  title: { type: Type.STRING },
                  yearsRange: { type: Type.STRING },
                  milestone: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '[]').trim()) as CareerPathResult[];
}

export async function generateInterviewQuestionsWithGemini(
  profile: UserProfile,
  targetRole: string,
  mode: 'Technical' | 'HR' | 'Mixed'
): Promise<InterviewQuestionItem[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Generate 5 realistic ${mode} interview questions for a ${profile.experienceLevel} candidate targeting "${targetRole}".
Candidate skills: ${profile.skills.join(', ')}. Include concise guidance on what an interviewer looks for.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            question: { type: Type.STRING },
            type: { type: Type.STRING },
            focusArea: { type: Type.STRING },
            guidance: { type: Type.STRING },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '[]').trim()) as InterviewQuestionItem[];
}

export async function evaluateInterviewAnswerWithGemini(params: {
  targetRole: string;
  question: string;
  answer: string;
}): Promise<InterviewFeedbackResult> {
  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Evaluate this candidate's interview response for "${params.targetRole}".
Question: "${params.question}"
Candidate Answer: "${params.answer}"
Give a 0-100 score, specific strengths, concrete communication improvements (clarity, STAR structure, metrics), and a polished model answer.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.INTEGER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          communicationFeedback: { type: Type.ARRAY, items: { type: Type.STRING } },
          improvedAnswer: { type: Type.STRING },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '{}').trim()) as InterviewFeedbackResult;
}

export async function scoreJobsWithGemini(
  profile: UserProfile,
  jobs: JobListing[]
): Promise<Array<{ id: string; aiMatchScore: number; aiMatchReason: string }>> {
  const compactJobs = jobs.map((j) => ({
    id: j.id,
    title: j.title,
    experienceLevel: j.experienceLevel,
    requiredSkills: j.requiredSkills,
    location: j.location,
  }));

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Score how well each job matches this candidate.
Candidate: ${profile.experienceLevel}, Target Role: ${profile.targetRole}, Preferred Location: ${profile.preferredLocation}, Skills: ${profile.skills.join(', ')}.
Jobs: ${JSON.stringify(compactJobs)}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            aiMatchScore: { type: Type.INTEGER },
            aiMatchReason: { type: Type.STRING },
          },
        },
      },
    },
  });

  return JSON.parse((response.text ?? '[]').trim()) as Array<{
    id: string;
    aiMatchScore: number;
    aiMatchReason: string;
  }>;
}

export async function editPointedImageWithNanoBanana(params: {
  imageBase64: string;
  mimeType: string;
  instruction: string;
  pointX: number;
  pointY: number;
  regionLabel?: string;
}): Promise<{ imageUrl: string; modelNote: string }> {
  const horizontalPos =
    params.pointX < 33 ? 'left' : params.pointX > 66 ? 'right' : 'center';
  const verticalPos =
    params.pointY < 33 ? 'upper' : params.pointY > 66 ? 'lower' : 'middle';

  const spatialPrompt = `Edit ONLY the area the user is pointing at in this picture:
- Pointed coordinate: ${Math.round(params.pointX)}% from the left edge, ${Math.round(params.pointY)}% from the top edge (${verticalPos}-${horizontalPos} region${params.regionLabel ? `, near ${params.regionLabel}` : ''}).
- Requested change: ${params.instruction}
Preserve the rest of the image, lighting, camera angle, and subject identity naturally and seamlessly.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-lite-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: params.imageBase64,
            mimeType: params.mimeType,
          },
        },
        {
          text: spatialPrompt,
        },
      ],
    },
  });

  let imageUrl = '';
  let modelNote = '';

  for (const part of response.candidates?.[0]?.content?.parts ?? []) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType ?? 'image/png';
      imageUrl = `data:${mime};base64,${part.inlineData.data}`;
    } else if (part.text) {
      modelNote += part.text;
    }
  }

  if (!imageUrl) {
    throw new Error('Nano Banana did not return an edited image. Try describing the edit more clearly.');
  }

  return { imageUrl, modelNote: modelNote.trim() };
}
