import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowRight, AlertCircle, Zap, Mail, Lock,
  Eye, EyeOff, ShieldCheck, Target, TrendingUp, Milestone,
  Code2, Database, Brain, ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/common/Button';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Incorrect email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError(null);
    setDemoLoading(true);
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to authenticate with demo student account.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F7F8FC] flex flex-col lg:grid lg:grid-cols-2 overflow-x-hidden">
      {/* =========================================================================
          LEFT PANEL — Brand and AI Experience (Desktop only)
         ========================================================================= */}
      <div className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-[#120E3D] via-[#1E1B4B] to-[#3B2896] text-white p-8 xl:p-11 flex-col justify-between selection:bg-brand-500 selection:text-white">
        {/* Subtle Ambient Glows */}
        <div
          className="absolute -top-32 -left-32 w-80 h-80 rounded-full bg-brand-500/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full bg-tealAccent-500/20 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Abstract AI Neural Network SVG Background */}
        <svg
          className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="networkGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#635BFF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0EA5A4" stopOpacity="0.8" />
            </linearGradient>
          </defs>
          <path
            d="M 60 120 L 180 80 L 320 160 L 220 300 L 100 240 Z"
            fill="none"
            stroke="url(#networkGradient)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <path
            d="M 280 200 L 420 140 L 520 280 L 360 380 L 220 300 Z"
            fill="none"
            stroke="url(#networkGradient)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <path
            d="M 120 400 L 260 480 L 460 420 L 380 560 L 180 540 Z"
            fill="none"
            stroke="url(#networkGradient)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <circle cx="60" cy="120" r="3" fill="#635BFF" opacity="0.9" />
          <circle cx="180" cy="80" r="4" fill="#0EA5A4" opacity="0.9" />
          <circle cx="320" cy="160" r="3" fill="#A5B4FC" opacity="0.9" />
          <circle cx="220" cy="300" r="4.5" fill="#635BFF" opacity="0.9" />
          <circle cx="100" cy="240" r="3" fill="#A5B4FC" opacity="0.9" />
          <circle cx="420" cy="140" r="3.5" fill="#0EA5A4" opacity="0.9" />
          <circle cx="520" cy="280" r="4" fill="#635BFF" opacity="0.9" />
          <circle cx="360" cy="380" r="3" fill="#A5B4FC" opacity="0.9" />
          <circle cx="260" cy="480" r="3.5" fill="#0EA5A4" opacity="0.9" />
          <circle cx="460" cy="420" r="3" fill="#635BFF" opacity="0.9" />
        </svg>

        {/* 1. Brand Logo Header */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-inner group-hover:bg-white/15 transition-all">
              <Sparkles className="w-4.5 h-4.5 text-tealAccent-400" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-lg xl:text-xl text-white tracking-tight">PathFinder</span>
              <span className="text-tealAccent-300 font-semibold text-3xs px-2 py-0.5 bg-white/10 rounded-full border border-white/15 tracking-wider">
                AI
              </span>
            </div>
          </Link>

          <span className="text-3xs uppercase tracking-wider font-semibold text-indigo-300/80 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">
            Career Guidance SaaS
          </span>
        </div>

        {/* 2. Middle: Hero Copy, Benefits & Connected Skill Journey */}
        <div className="relative z-10 my-auto py-5 space-y-5 xl:space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-500/20 border border-brand-400/30 text-tealAccent-300 text-3xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3 h-3 text-tealAccent-400" />
              Machine Learning Guided
            </div>
            <h1 className="text-2xl xl:text-3xl font-extrabold text-white tracking-tight leading-snug">
              Build your future, one skill at a time.
            </h1>
            <p className="text-xs xl:text-sm text-indigo-200/90 mt-1 font-normal leading-relaxed">
              Personalized career guidance powered by AI.
            </p>
          </div>

          {/* Three Benefit Rows */}
          <div className="space-y-2.5">
            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-xs">
              <div className="w-7 h-7 rounded-lg bg-tealAccent-500/20 border border-tealAccent-400/30 flex items-center justify-center shrink-0 mt-0.5">
                <Target className="w-3.5 h-3.5 text-tealAccent-300" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-white">1. Discover your career path</h2>
                <p className="text-2xs text-indigo-200/80 leading-relaxed">
                  Calibrated industry benchmarks across AI/ML, Cloud, Data, and Full-Stack Engineering.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-xs">
              <div className="w-7 h-7 rounded-lg bg-brand-500/20 border border-brand-400/30 flex items-center justify-center shrink-0 mt-0.5">
                <TrendingUp className="w-3.5 h-3.5 text-indigo-300" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-white">2. Close your skill gaps</h2>
                <p className="text-2xs text-indigo-200/80 leading-relaxed">
                  Competency audits distinguishing verified resume evidence from self-reported proficiency.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-xs">
              <div className="w-7 h-7 rounded-lg bg-amber-500/20 border border-amber-400/30 flex items-center justify-center shrink-0 mt-0.5">
                <Milestone className="w-3.5 h-3.5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-xs font-bold text-white">3. Learn with a personalized roadmap</h2>
                <p className="text-2xs text-indigo-200/80 leading-relaxed">
                  Weekly milestones sequenced strictly by topological prerequisite dependencies.
                </p>
              </div>
            </div>
          </div>

          {/* Compact Visual Skill Journey Connecting Python, Machine Learning, and SQL */}
          <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 backdrop-blur-md">
            <div className="flex items-center justify-between text-3xs uppercase tracking-wider font-bold text-indigo-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-tealAccent-400" />
                Adaptive Competency Journey
              </span>
              <span className="text-tealAccent-400 text-3xs">Prerequisite Pipeline</span>
            </div>

            <div className="grid grid-cols-3 gap-2 relative items-center">
              {/* Node 1: Python */}
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-center flex flex-col items-center">
                <div className="w-6 h-6 rounded-md bg-indigo-500/20 flex items-center justify-center mb-1 text-indigo-300">
                  <Code2 className="w-3 h-3" />
                </div>
                <span className="text-2xs font-bold text-white">Python</span>
                <span className="text-3xs text-indigo-300/80">Foundations</span>
              </div>

              {/* Node 2: SQL */}
              <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-center flex flex-col items-center">
                <div className="w-6 h-6 rounded-md bg-tealAccent-500/20 flex items-center justify-center mb-1 text-tealAccent-300">
                  <Database className="w-3 h-3" />
                </div>
                <span className="text-2xs font-bold text-white">SQL</span>
                <span className="text-3xs text-tealAccent-300/80">Persistence</span>
              </div>

              {/* Node 3: Machine Learning */}
              <div className="p-2 rounded-xl bg-gradient-to-b from-brand-500/30 to-brand-700/30 border border-brand-400/40 text-center flex flex-col items-center shadow-xs">
                <div className="w-6 h-6 rounded-md bg-brand-500/30 flex items-center justify-center mb-1 text-brand-200">
                  <Brain className="w-3 h-3" />
                </div>
                <span className="text-2xs font-bold text-white">Machine Learning</span>
                <span className="text-3xs text-brand-200 font-semibold">Specialization</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Bottom Quote */}
        <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-indigo-200/80">
          <p className="italic font-medium">
            &ldquo;New skills. Better opportunities. A brighter future.&rdquo;
          </p>
          <span className="text-3xs text-indigo-400">PathFinder AI</span>
        </div>
      </div>

      {/* =========================================================================
          RIGHT PANEL — Login Form (Desktop & Mobile)
         ========================================================================= */}
      <div className="flex-1 flex flex-col justify-center items-center p-5 sm:p-8 xl:p-12 min-h-screen">
        {/* Mobile Header (Brand Logo) */}
        <Link to="/" className="inline-flex lg:hidden items-center gap-2.5 mb-6">
          <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-sm shadow-brand-500/25">
            <Sparkles className="w-4.5 h-4.5 text-tealAccent-300" />
          </div>
          <div className="flex items-baseline gap-1">
            <span className="font-bold text-xl text-textPrimary tracking-tight">PathFinder</span>
            <span className="text-brand-600 font-bold text-3xs px-1.5 py-0.2 bg-brand-50 rounded border border-brand-500/20">
              AI
            </span>
          </div>
        </Link>

        {/* Login Card */}
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.06)] p-6 sm:p-8">
          {/* Form Header */}
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-textPrimary tracking-tight">Welcome back</h2>
            <p className="text-xs text-textSecondary mt-0.5">
              Sign in to continue your journey.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Quick Demo Student Login Button */}
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={handleDemo}
            isLoading={demoLoading}
            className="w-full mb-5 border-brand-500/30 bg-brand-50/70 hover:bg-brand-100/90 text-brand-700 font-semibold transition-all shadow-2xs cursor-pointer py-2.5"
            icon={<Zap className="w-4 h-4 text-brand-600 fill-brand-600/30" />}
          >
            Quick Demo Student Login (1-Click)
          </Button>

          {/* Divider */}
          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-2xs uppercase tracking-wider">
              <span className="bg-white px-3 text-slate-400 font-semibold">Or sign in with email</span>
            </div>
          </div>

          {/* Credentials Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-textPrimary mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@pathfinder.ai"
                  className="w-full pl-10 pr-3.5 py-2.5 text-xs bg-slate-50/80 border border-borderSubtle rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-textPrimary placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-textPrimary">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-xs bg-slate-50/80 border border-borderSubtle rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-textPrimary placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Prominent Violet Gradient Sign In Button */}
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={loading}
              className="w-full mt-2 bg-gradient-to-r from-brand-500 via-indigo-600 to-brand-600 hover:from-brand-600 hover:to-indigo-700 text-white font-semibold py-2.5 rounded-xl shadow-md shadow-brand-500/20 active:scale-[0.99] transition-all cursor-pointer"
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              Sign In
            </Button>
          </form>

          {/* Registration Navigation */}
          <div className="mt-5 text-center text-xs text-textSecondary">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 transition-colors">
              Create an account
            </Link>
          </div>

          {/* Security Reassurance */}
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-2xs text-slate-400">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>End-to-end encrypted session &amp; verified sandbox</span>
          </div>
        </div>
      </div>
    </div>
  );
};
