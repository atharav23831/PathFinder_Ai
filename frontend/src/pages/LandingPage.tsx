import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, Compass, Target, ArrowRight, CheckCircle2,
  FileText, BarChart3, Milestone, ShieldCheck, Cpu, Code
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleDemoLaunch = async () => {
    try {
      await loginDemo();
      navigate('/dashboard');
    } catch {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-borderSubtle bg-white/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-lg text-textPrimary tracking-tight">PathFinder AI</span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-textSecondary">
            <a href="#features" className="hover:text-textPrimary transition-colors">Features</a>
            <a href="#workflow" className="hover:text-textPrimary transition-colors">How It Works</a>
            <a href="#methodology" className="hover:text-textPrimary transition-colors">AI Architecture</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="px-4 py-2 text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <button
                  onClick={handleDemoLaunch}
                  className="px-3.5 py-1.5 text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 border border-brand-500/20 rounded-lg transition-colors"
                >
                  ⚡ Instant Demo
                </button>
                <Link
                  to="/login"
                  className="px-4 py-1.5 text-xs font-medium text-textPrimary hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 rounded-lg shadow-xs transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-20 pb-16 px-6 text-center max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-brand-50 text-brand-600 border border-brand-500/20 mb-6">
          <Cpu className="w-3.5 h-3.5" />
          Pretrained Semantic Matching & Explainable Recommendation Engine
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-textPrimary tracking-tight leading-tight mb-6">
          Build a Career That <span className="text-brand-500">Fits Your Skills</span>
        </h1>
        <p className="text-lg text-textSecondary max-w-2xl mx-auto mb-10 leading-relaxed">
          PathFinder AI analyzes student resumes using NLP, identifies technical skill gaps against verified industry career requirements, and constructs prerequisite-aware learning roadmaps.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/register"
            className="px-6 py-3 rounded-lg text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 shadow-md shadow-brand-500/20 transition-all flex items-center gap-2"
          >
            Get Started
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            onClick={handleDemoLaunch}
            className="px-6 py-3 rounded-lg text-sm font-semibold text-textPrimary bg-white border border-borderSubtle hover:bg-slate-50 shadow-xs transition-all flex items-center gap-2"
          >
            Explore Live Demo
          </button>
        </div>
      </section>

      {/* Interactive Dashboard Preview Banner */}
      <section className="max-w-6xl mx-auto px-6 mb-24">
        <div className="bg-white rounded-2xl border border-borderSubtle p-6 shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between pb-4 border-b border-borderSubtle mb-6">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-red-400"></span>
              <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
              <span className="w-3 h-3 rounded-full bg-green-400"></span>
              <span className="text-xs font-medium text-slate-400 ml-2">PathFinder AI — Student Intelligence Console</span>
            </div>
            <span className="text-xs px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
              Target: AI/ML Engineer (68% Readiness)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase">Weighted Skill Coverage</p>
              <p className="text-3xl font-extrabold text-brand-600 mt-2">68.4%</p>
              <p className="text-xs text-slate-500 mt-1">Based on 11 required competencies</p>
              <div className="w-full bg-slate-200 h-2 rounded-full mt-3 overflow-hidden">
                <div className="bg-brand-500 h-full rounded-full" style={{ width: '68.4%' }}></div>
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase">Skill Gap Breakdown</p>
              <div className="flex items-center justify-between mt-3 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span> 5 Matched
                </span>
                <span className="flex items-center gap-1.5 font-medium text-amber-700">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span> 3 Partial
                </span>
                <span className="flex items-center gap-1.5 font-medium text-rose-700">
                  <span className="w-2 h-2 rounded-full bg-rose-500"></span> 3 Missing
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-3">Immediate target: PyTorch, Docker, Natural Language Processing</p>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
              <p className="text-xs font-semibold text-slate-500 uppercase">Next Milestone</p>
              <p className="text-sm font-bold text-slate-800 mt-2">Week 3: Deep Learning Architectures</p>
              <p className="text-xs text-slate-500 mt-1">Estimated: 10 hrs • Prerequisite: Verified Python</p>
              <span className="inline-block mt-3 text-xs font-semibold text-tealAccent-600 bg-tealAccent-50 px-2 py-1 rounded">
                Prerequisite Readiness: 100%
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section id="workflow" className="py-16 bg-white border-y border-borderSubtle">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-textPrimary tracking-tight">How PathFinder AI Works</h2>
            <p className="text-sm text-textSecondary mt-3">From raw resume to verifiable career progression in three systematic steps.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-xl border border-borderSubtle bg-background">
              <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold mb-4">1</div>
              <h3 className="text-lg font-bold text-textPrimary mb-2">Resume NLP Extraction</h3>
              <p className="text-sm text-textSecondary leading-relaxed">
                Extract technical skills from PDF resumes with boundary matching, controlled vocabularies, and alias normalization.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-borderSubtle bg-background">
              <div className="w-10 h-10 rounded-lg bg-tealAccent-50 text-tealAccent-600 flex items-center justify-center font-bold mb-4">2</div>
              <h3 className="text-lg font-bold text-textPrimary mb-2">Weighted Gap Analysis</h3>
              <p className="text-sm text-textSecondary leading-relaxed">
                Computes mathematical coverage scores against target careers and categorizes skills into Matched, Partial, and Missing.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-borderSubtle bg-background">
              <div className="w-10 h-10 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center font-bold mb-4">3</div>
              <h3 className="text-lg font-bold text-textPrimary mb-2">Prerequisite-Aware Roadmaps</h3>
              <p className="text-sm text-textSecondary leading-relaxed">
                Generates a weekly schedule respecting student time budgets, sequencing foundational concepts before advanced architectures.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section id="methodology" className="py-16 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-textPrimary tracking-tight">AI & Scientific Methodology</h2>
          <p className="text-sm text-textSecondary mt-3">Inspired by recent literature on NLP skill extraction and curriculum planning.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-borderSubtle bg-white">
            <div className="flex items-center gap-3 mb-3">
              <Code className="w-5 h-5 text-brand-500" />
              <h3 className="font-bold text-base text-textPrimary">Semantic Vector Matcher</h3>
            </div>
            <p className="text-sm text-textSecondary leading-relaxed">
              Utilizes local <code className="text-xs bg-slate-100 px-1 py-0.5 rounded text-brand-600">sentence-transformers/all-MiniLM-L6-v2</code> embeddings and cosine similarity. Encodes descriptions and computes similarity locally without transmitting student data to third-party APIs.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-borderSubtle bg-white">
            <div className="flex items-center gap-3 mb-3">
              <BarChart3 className="w-5 h-5 text-tealAccent-500" />
              <h3 className="font-bold text-base text-textPrimary">Hybrid Scoring Function</h3>
            </div>
            <p className="text-sm text-textSecondary leading-relaxed">
              Ranks resources and projects using: <code className="text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-800">R = 0.45G + 0.30S + 0.15C + 0.10I</code>, balancing skill gap coverage, semantic alignment, prerequisite readiness, and student interest.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-borderSubtle bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-textSecondary gap-4">
          <p>© 2026 PathFinder AI — Personalized Career & Learning Recommendation System.</p>
          <div className="flex items-center gap-6 font-medium">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-brand-500" /> Academic Sandbox</span>
            <span>FastAPI + PostgreSQL + React</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
