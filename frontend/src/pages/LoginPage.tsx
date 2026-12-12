import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Ticket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/events');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <span className="w-8 h-8 rounded-md bg-[#1D4ED8] text-white inline-flex items-center justify-center">
            <Ticket className="w-4 h-4" />
          </span>
          <span className="text-xl font-semibold tracking-tight text-[#0F172A]">EventBook</span>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-8">
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-[#0F172A]">Sign in to your account</h1>
            <p className="text-sm text-[#475569] mt-1">
              Browse upcoming events and manage your ticket reservations.
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-[#0F172A] mb-1.5">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8] focus:ring-1 focus:ring-[#1D4ED8]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#1D4ED8] hover:bg-indigo-800 disabled:opacity-60 text-white text-sm font-medium transition-colors"
            >
              <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#475569]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-medium text-[#1D4ED8] hover:underline">
              Create account
            </Link>
          </p>
        </div>

        <div className="mt-4 p-4 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569]">
          <p className="font-medium text-[#0F172A] mb-2">Seeded Demo Credentials</p>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span>
                Admin: <code className="text-[#0F172A]">admin@eventbook.com</code> /{' '}
                <code className="text-[#0F172A]">Admin@123</code>
              </span>
              <button
                type="button"
                onClick={() => fillDemo('admin@eventbook.com', 'Admin@123')}
                className="text-[#1D4ED8] font-medium hover:underline"
              >
                Use
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>
                User: <code className="text-[#0F172A]">user@eventbook.com</code> /{' '}
                <code className="text-[#0F172A]">User@123</code>
              </span>
              <button
                type="button"
                onClick={() => fillDemo('user@eventbook.com', 'User@123')}
                className="text-[#1D4ED8] font-medium hover:underline"
              >
                Use
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

