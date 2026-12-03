import React, { useState } from 'react';
import { ArrowLeft, Compass, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { UserAccount } from '../types';

interface AuthViewsProps {
  mode: 'login' | 'signup' | 'forgot-password';
  onSwitchMode: (mode: 'login' | 'signup' | 'forgot-password') => void;
  onBackHome: () => void;
  onAuthSuccess: (token: string, user: UserAccount) => void;
}

export const AuthViews: React.FC<AuthViewsProps> = ({
  mode,
  onSwitchMode,
  onBackHome,
  onAuthSuccess,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!fullName.trim()) throw new Error('Please enter your full name.');
        if (!email.includes('@')) throw new Error('Please enter a valid email address.');
        if (password.length < 6) {
          throw new Error('Password must be at least 6 characters.');
        }
        const res = await api.register({ email, password, fullName });
        onAuthSuccess(res.token, res.user);
      } else if (mode === 'login') {
        if (!email.includes('@') || !password) {
          throw new Error('Enter both your email and password.');
        }
        const res = await api.login({ email, password });
        onAuthSuccess(res.token, res.user);
      } else {
        if (!email.includes('@') || newPassword.length < 6) {
          throw new Error(
            'Enter your registered email and a new password (min 6 characters).'
          );
        }
        const res = await api.resetPassword({ email, newPassword });
        setSuccessMsg(res.message);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAuth = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await api.demoLogin();
      onAuthSuccess(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Careers
        </button>
        <div className="flex items-center gap-2 font-display font-bold text-slate-950">
          <Compass className="w-4 h-4 text-indigo-600" />
          <span>Careers</span>
        </div>
      </div>

      <div className="max-w-md w-full mx-auto my-10 bg-white border border-slate-200 rounded-xl p-7">
        <h1 className="font-display text-2xl font-bold text-slate-950">
          {mode === 'login'
            ? 'Welcome back'
            : mode === 'signup'
            ? 'Create your Careers account'
            : 'Reset your password'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          {mode === 'login'
            ? 'Sign in to access your career dashboard, AI tools, and saved opportunities.'
            : mode === 'signup'
            ? 'Set up your personal Career Operating System in under a minute.'
            : 'Update the password for your custom Careers account.'}
        </p>

        {mode !== 'forgot-password' && (
          <div className="mt-6">
            <button
              type="button"
              onClick={handleDemoAuth}
              disabled={loading}
              className="w-full py-2.5 px-4 text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center gap-2.5"
            >
              <span className="w-4 h-4 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                G
              </span>
              Continue with Demo Google Workspace
            </button>
            <p className="text-[11px] text-slate-500 text-center mt-2">
              Loads the pre-populated demo profile (Alex Morgan) for immediate exploration.
            </p>
            <div className="relative my-5">
              <div className="border-t border-slate-200" />
              <span className="absolute left-1/2 -top-2.5 -translate-x-1/2 bg-white px-3 text-xs text-slate-400">
                or use email
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Taylor"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
            />
          </div>

          {mode !== 'forgot-password' ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      onSwitchMode('forgot-password');
                    }}
                    className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500"
              />
            </div>
          )}

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="px-3.5 py-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === 'login'
              ? 'Sign In'
              : mode === 'signup'
              ? 'Create Account'
              : 'Update Password'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-600">
          {mode === 'login' ? (
            <>
              New to Careers?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onSwitchMode('signup');
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onSwitchMode('login');
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Careers Operating System · One Platform. Every Career Possibility.
      </p>
    </div>
  );
};
