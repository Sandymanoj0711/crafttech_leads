'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Eye, EyeOff } from 'lucide-react';
import { apiFetch } from '@/lib/api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function LoginPage() {
  const router = useRouter();
  const [loginType, setLoginType] = useState<'user' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('Sign In');
  const [error, setError] = useState<string | null>(null);

  // Wake up Render free-tier backend as soon as the login page opens
  useEffect(() => {
    fetch(`${API_URL}/docs`, { mode: 'no-cors' }).catch(() => {});
  }, []);

  const attemptLogin = () =>
    apiFetch<{
      access_token: string;
      role: string;
      name: string;
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, login_type: loginType }),
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setStatusText('Signing in...');
    try {
      let data;
      try {
        data = await attemptLogin();
      } catch (firstErr: any) {
        if (firstErr?.message === 'Failed to fetch') {
          setStatusText('Waking up server, retrying...');
          await new Promise((r) => setTimeout(r, 3000));
          data = await attemptLogin();
        } else {
          throw firstErr;
        }
      }
      localStorage.setItem('craftleads_access_token', data.access_token);
      document.cookie = `craftleads_token=${data.access_token}; path=/; max-age=2592000`;
      document.cookie = `craftleads_role=${data.role}; path=/; max-age=2592000`;
      router.push(data.role === 'admin' ? '/admin/overview' : '/dashboard');
    } catch (err: any) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Server is waking up. Please wait 10 seconds and click Sign In again.'
          : err.message
      );
    } finally {
      setLoading(false);
      setStatusText('Sign In');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC]">
      <div className="lg:w-1/2 bg-[#064E3B] text-white p-8 lg:p-10 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="CraftTech Logo"
              className="h-11 w-auto rounded-lg bg-white p-1 object-contain"
            />
            <div>
              <div className="text-xl font-bold tracking-tight">CraftLeads</div>
              <div className="text-xs text-emerald-200">by CraftTech</div>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#D1FAE5] text-[#064E3B]">
            11 Global Regions
          </span>
        </div>

        <div className="my-10 lg:my-auto max-w-lg space-y-4">
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight tracking-tight">
            High-intent local leads, verified and ready to pitch.
          </h1>
          <p className="text-sm lg:text-base text-emerald-100/90 leading-relaxed">
            Discover colleges and local businesses without websites across Tamil Nadu, UAE, Singapore, USA, and 7 more territories—complete with verified phone numbers, Google Maps links, and instant WhatsApp outreach.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-emerald-200/80 pt-4 border-t border-emerald-800/70">
          <span>CraftTech Internal &amp; Partner CRM</span>
          <span className="font-mono">Live Supabase</span>
        </div>
      </div>

      <div className="lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#E2E8F0] p-8 shadow-sm">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#0F172A]">Welcome back</h2>
            <p className="text-sm text-[#475569] mt-1">Sign in to access your regional lead pipeline.</p>
          </div>
          <div className="grid grid-cols-2 p-1 bg-[#F1F5F9] rounded-xl border border-[#E2E8F0] mb-6">
            <button
              type="button"
              onClick={() => setLoginType('user')}
              className={`py-2 rounded-lg text-sm font-semibold ${
                loginType === 'user' ? 'bg-[#064E3B] text-white' : 'text-[#475569]'
              }`}
            >
              User Login
            </button>
            <button
              type="button"
              onClick={() => setLoginType('admin')}
              className={`py-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1.5 ${
                loginType === 'admin' ? 'bg-[#064E3B] text-white' : 'text-[#475569]'
              }`}
            >
              <Shield className="w-4 h-4" /> Admin Login
            </button>
          </div>

          {loginType === 'admin' && (
            <div className="mb-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              Admin access is monitored.
            </div>
          )}

          {error && (
            <div className="mb-4 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm"
            />
            <div className="relative">
              <input
                type={showPw ? 'text' : 'password'}
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569]"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#064E3B] hover:bg-[#022C22] disabled:opacity-60 text-white font-semibold text-sm"
            >
              {statusText}
            </button>
          </form>
          <p className="mt-4 text-center text-xs text-[#475569]">
            Don&apos;t have an account? Ask your admin.
          </p>
        </div>
      </div>
    </div>
  );
}
