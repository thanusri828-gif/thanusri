import React, { useState } from 'react';
import { Loader2, Send, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import type { ChatMessage, UserProfile } from '../types';

interface AssistantPanelProps {
  profile: UserProfile;
}

const QUICK_PROMPTS = [
  'Suggest 3 career paths that fit my current skills and goals.',
  'How should I plan a 90-day transition into my target role?',
  'What portfolio project will make my resume stand out most?',
  'Give me a concise 30-second elevator pitch for interviews.',
];

export const AssistantPanel: React.FC<AssistantPanelProps> = ({ profile }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hi ${profile.fullName}. I have your profile context loaded (${profile.experienceLevel}, targeting ${profile.targetRole} with skills in ${profile.skills.slice(0, 5).join(', ')}). Ask me anything about career transitions, skill plans, resume strategy, or learning resources.`,
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const apiHistory = messages
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({
          role: m.role === 'user' ? ('user' as const) : ('model' as const),
          text: m.content,
        }));
      const res = await api.chat({ message: trimmed, history: apiHistory });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Career Assistant.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col h-[calc(100vh-11rem)] min-h-[540px]">
      <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-950">
            AI Career Assistant
          </h2>
          <p className="text-xs text-slate-500">
            Personalized to {profile.targetRole} · {profile.experienceLevel}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMessages((prev) => prev.slice(0, 1))}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg hover:text-slate-900"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Thread
        </button>
      </div>

      {/* Quick Prompt Strip */}
      <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/70 flex items-center gap-2 overflow-x-auto">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:border-indigo-300 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${
              msg.role === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            <div
              className={`max-w-2xl rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-50 border border-slate-200 text-slate-800'
              }`}
            >
              {msg.content}
            </div>
            <span className="text-[11px] text-slate-400 mt-1 px-1">
              {msg.role === 'user' ? 'You' : 'Careers Assistant'} · {msg.timestamp}
            </span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            Thinking through your career context...
          </div>
        )}

        {error && (
          <div className="px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {error}
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-4 border-t border-slate-200 bg-white flex items-center gap-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about career paths, salary prep, skill priorities, or transitions..."
          className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Send className="w-4 h-4" />
          Send
        </button>
      </form>
    </div>
  );
};
