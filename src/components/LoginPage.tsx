import React, { useState } from 'react';
import { Eye, EyeOff, Shield, AlertCircle, Lock, Mail } from 'lucide-react';
import { Role } from '../types';
import { Logo } from './Logo';

interface LoginPageProps {
  onLogin: (role: Role, email: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [roleTab, setRoleTab] = useState<Role>('USER');
  const [email, setEmail] = useState('ravi@crafttech.in');
  const [password, setPassword] = useState('crafttech123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);

  const handleTabChange = (tab: Role) => {
    setRoleTab(tab);
    setError(null);
    if (tab === 'ADMIN') {
      setEmail('admin@crafttech.in');
      setPassword('admin123');
    } else {
      setEmail('ravi@crafttech.in');
      setPassword('crafttech123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (attempts >= 5) {
      setError('Too many attempts. Try again in 15 minutes.');
      return;
    }

    if (email.toLowerCase().includes('arun')) {
      setError('Account disabled. Contact your admin.');
      return;
    }

    if (!email.trim() || !password.trim() || password.length < 4) {
      const next = attempts + 1;
      setAttempts(next);
      setError(
        next >= 5
          ? 'Too many attempts. Try again in 15 minutes.'
          : 'Wrong password or email. Please check your credentials.'
      );
      return;
    }

    onLogin(roleTab, email);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F0FDF4]">
      {/* Left Split: Deep Emerald Brand Panel */}
      <div className="lg:w-1/2 bg-[#064E3B] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Logo light size="lg" />
          <p className="mt-3 text-emerald-200 font-medium tracking-wide text-sm">
            Craft • Build • Innovate
          </p>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/70 border border-emerald-700 text-emerald-200 text-xs font-medium mb-5">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            Live across all 38 Tamil Nadu Districts
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold leading-tight">
            Find Colleges, Business Clients &amp; App Requests every hour.
          </h1>
          <p className="mt-4 text-emerald-100/85 text-sm leading-relaxed">
            Built for CraftTech&apos;s outreach team to discover colleges for workshops &amp;
            hackathons, local businesses without websites, and live web/app project requests.
          </p>

          {/* Clean geometric illustration */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3.5">
              <div className="text-xl font-bold text-[#10B981]">38</div>
              <div className="text-xs text-emerald-100 mt-0.5">TN Districts</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3.5">
              <div className="text-xl font-bold text-[#10B981]">1 hr</div>
              <div className="text-xs text-emerald-100 mt-0.5">Auto Refresh</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl p-3.5">
              <div className="text-xl font-bold text-[#10B981]">1-Click</div>
              <div className="text-xs text-emerald-100 mt-0.5">WhatsApp Share</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-emerald-200/70">
          © {new Date().getFullYear()} CraftTech • Tamil Nadu, India
        </div>
      </div>

      {/* Right Split: Login Card */}
      <div className="lg:w-1/2 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-[#E2E8F0] p-7 sm:p-8">
          {/* Role Toggle */}
          <div className="grid grid-cols-2 p-1 bg-[#F0FDF4] rounded-xl border border-[#E2E8F0] mb-6">
            <button
              type="button"
              onClick={() => handleTabChange('USER')}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                roleTab === 'USER'
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              User Login
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('ADMIN')}
              className={`py-2.5 text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                roleTab === 'ADMIN'
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin Login
            </button>
          </div>

          {roleTab === 'ADMIN' && (
            <div className="mb-5 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              <Shield className="w-4 h-4 shrink-0 text-amber-600" />
              Admin access is monitored. All actions are logged.
            </div>
          )}

          <h2 className="text-2xl font-bold text-[#0F172A]">Welcome back</h2>
          <p className="text-sm text-[#475569] mt-1">
            Sign in to your CraftLeads {roleTab === 'ADMIN' ? 'Admin' : 'Team'} account
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@crafttech.in"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#475569] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E2E8F0] text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#475569] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-[#475569] cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-[#E2E8F0] text-[#064E3B] focus:ring-[#047857]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() =>
                  setError('Please contact your CraftTech Admin to reset your password.')
                }
                className="text-[#047857] font-semibold hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#064E3B] hover:bg-[#022C22] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#475569]">
            Don&apos;t have an account?{' '}
            <span className="font-semibold text-[#0F172A]">Ask your admin.</span>
          </p>
        </div>

        <footer className="mt-6 text-center text-xs text-[#475569]">
          CraftTech • Support:{' '}
          <a href="mailto:support@crafttech.in" className="text-[#047857] hover:underline">
            support@crafttech.in
          </a>
        </footer>
      </div>
    </div>
  );
};
