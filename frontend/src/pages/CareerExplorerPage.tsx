import React, { useState, useEffect } from 'react';
import {
  Target, Search, Filter, ArrowRight, CheckCircle2, ChevronRight,
  TrendingUp, Scale, X, Layers, Award, Sparkles
} from 'lucide-react';
import { careerService, profileService } from '../services/api';
import { Career } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { useNotifications } from '../context/NotificationContext';
import { useToast } from '../context/ToastContext';

export const CareerExplorerPage: React.FC = () => {
  const { addNotification } = useNotifications();
  const { warning, success } = useToast();
  const [careers, setCareers] = useState<Career[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [selectedCareer, setSelectedCareer] = useState<Career | null>(null);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [comparisonResults, setComparisonResults] = useState<any[]>([]);
  const [comparing, setComparing] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCareers();
  }, [search, selectedDomain]);

  const loadCareers = async () => {
    setLoading(true);
    try {
      const domainFilter = selectedDomain === 'All' ? undefined : selectedDomain;
      const data = await careerService.getCareers(search || undefined, domainFilter);
      setCareers(data);
      if (data.length > 0 && !selectedCareer) {
        setSelectedCareer(data[0]);
      }
    } catch (err) {
      console.error('Failed to load careers', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTarget = async (careerId: string) => {
    try {
      await profileService.updateProfile({ target_career_id: careerId });
      const matched = careers.find(c => c.id === careerId);
      setSuccessMsg('Target career updated! Your roadmap and skill gap metrics have refreshed.');
      addNotification({
        title: 'Career Target Selected',
        message: `Set "${matched?.title || 'Target Role'}" as your active career focus.`,
        type: 'career',
        link: '/roadmap',
      });
      success(
        `Target Career Selected: ${matched?.title || 'Target Role'}`,
        'Your recommendation engine and learning roadmap are now synchronized.'
      );
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      console.error('Failed to set target career', err);
    }
  };

  const toggleCompare = (careerId: string) => {
    if (compareList.includes(careerId)) {
      setCompareList(compareList.filter(id => id !== careerId));
    } else {
      if (compareList.length >= 3) {
        warning(
          'Comparison Limit Reached',
          'You can select a maximum of 3 career paths to compare simultaneously.'
        );
        return;
      }
      setCompareList([...compareList, careerId]);
    }
  };

  const runComparison = async () => {
    if (compareList.length === 0) return;
    try {
      setComparing(true);
      const res = await careerService.compareCareers(compareList);
      setComparisonResults(res);
    } catch (err) {
      console.error('Failed comparison', err);
    }
  };

  const domains = [
    'All',
    'Artificial Intelligence',
    'Software Engineering',
    'Data & Analytics',
    'Cloud & Infrastructure',
    'Operations & Systems',
    'Security & Defense'
  ];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Career Explorer & Comparison</h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
            Explore 8 industry roles, examine essential competency weights, and benchmark readiness.
          </p>
        </div>

        {compareList.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1.5 rounded-lg border border-brand-500/20">
              {compareList.length} of 3 Selected
            </span>
            <Button
              variant="primary"
              size="sm"
              onClick={runComparison}
              icon={<Scale className="w-3.5 h-3.5" />}
            >
              Compare Paths
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setCompareList([]); setComparisonResults([]); setComparing(false); }}
            >
              Clear
            </Button>
          </div>
        )}
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Comparison Modal / Drawer */}
      {comparing && comparisonResults.length > 0 && (
        <Card className="border-2 border-brand-500/30 p-6 space-y-4 shadow-md bg-gradient-to-b from-white to-slate-50/50">
          <div className="flex items-center justify-between pb-3 border-b border-borderSubtle">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-brand-500" />
              <h2 className="text-sm sm:text-base font-bold text-textPrimary">
                Side-by-Side Career Readiness Benchmark
              </h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setComparing(false)}>
              Close Comparison
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {comparisonResults.map((item) => (
              <div key={item.career.id} className="p-5 rounded-xl bg-white border border-borderSubtle shadow-xs space-y-3">
                <Badge variant="secondary" size="sm">{item.career.domain}</Badge>
                <h3 className="text-base font-bold text-textPrimary leading-snug">{item.career.title}</h3>
                <p className="text-xs text-slate-500 font-medium">{item.career.salary_range}</p>

                <div className="p-3.5 rounded-lg bg-slate-50 border border-borderSubtle space-y-2">
                  <div className="flex justify-between items-baseline">
                    <span className="text-2xs font-bold text-textSecondary uppercase">Readiness</span>
                    <span className="text-xl font-extrabold text-brand-600">{item.coverage_percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-brand-500 h-full rounded-full"
                      style={{ width: `${item.coverage_percentage}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-2xs pt-1 text-slate-600">
                    <span className="text-emerald-700 font-bold">{item.matched_skills_count} Matched</span>
                    <span className="text-amber-700 font-bold">{item.partial_skills_count} Partial</span>
                    <span className="text-rose-700 font-bold">{item.missing_skills_count} Missing</span>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={() => handleSelectTarget(item.career.id)}
                >
                  Set as Target Goal
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search careers by title, description, or competencies..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-borderSubtle rounded-xl text-textPrimary focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-2xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {domains.map((dom) => (
            <button
              key={dom}
              onClick={() => setSelectedDomain(dom)}
              className={`px-3 py-1.5 rounded-lg text-2xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedDomain === dom
                  ? 'bg-brand-500 text-white shadow-2xs'
                  : 'bg-white border border-borderSubtle text-textSecondary hover:bg-slate-50'
              }`}
            >
              {dom}
            </button>
          ))}
        </div>
      </div>

      {/* Career Cards & Detail Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Career Cards (2 cols) */}
        <div className="lg:col-span-2">
          {careers.length === 0 ? (
            <EmptyState
              icon={Target}
              title="No career paths found"
              description="Try adjusting your search query or domain filter."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {careers.map((c) => {
                const isSelected = selectedCareer?.id === c.id;
                const isCompared = compareList.includes(c.id);

                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCareer(c)}
                    className={`p-5 rounded-xl border bg-white cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-brand-500 ring-2 ring-brand-500/10 shadow-sm'
                        : 'border-borderSubtle hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-2xs text-textSecondary mb-2.5">
                        <Badge variant="secondary" size="sm">{c.domain}</Badge>
                        <span className="font-semibold text-slate-500 whitespace-nowrap text-2xs">{c.salary_range}</span>
                      </div>

                      <h3 className="text-base font-bold text-textPrimary leading-snug">{c.title}</h3>
                      <p className="text-xs text-textSecondary mt-2 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-borderSubtle flex items-center justify-between">
                      <span className="text-2xs font-semibold text-slate-500">
                        {c.skills.length} core competencies
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleCompare(c.id);
                        }}
                        className={`text-2xs px-2.5 py-1 rounded-md font-bold transition-colors cursor-pointer ${
                          isCompared
                            ? 'bg-brand-500 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isCompared ? '✓ Selected' : '+ Compare'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Selected Career Deep Dive Pane */}
        {selectedCareer && (
          <div className="bg-white rounded-xl border border-borderSubtle p-6 shadow-xs h-fit sticky top-24 space-y-5">
            <div>
              <Badge variant="primary" size="sm">{selectedCareer.domain}</Badge>
              <h2 className="text-lg font-bold text-textPrimary mt-1.5">{selectedCareer.title}</h2>
              <p className="text-xs text-emerald-600 font-semibold mt-0.5">{selectedCareer.salary_range}</p>
              <p className="text-xs text-textSecondary mt-2.5 leading-relaxed">
                {selectedCareer.description}
              </p>
            </div>

            <Button
              variant="primary"
              size="sm"
              className="w-full"
              onClick={() => handleSelectTarget(selectedCareer.id)}
              icon={<Target className="w-3.5 h-3.5" />}
            >
              Set as My Target Goal
            </Button>

            <div className="pt-4 border-t border-borderSubtle">
              <p className="text-2xs font-bold text-textPrimary uppercase tracking-wider mb-3">
                Required Competencies & Weights
              </p>
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {selectedCareer.skills.map((s) => (
                  <div key={s.skill_id} className="p-3 rounded-lg bg-slate-50/70 border border-borderSubtle text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-textPrimary">{s.skill_name}</span>
                      <span className="text-2xs font-semibold text-brand-600">
                        Weight: {s.importance.toFixed(1)} / 5.0
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-2xs text-textSecondary">
                      <span>{s.category}</span>
                      <span className="font-semibold text-slate-700">
                        {Math.round(s.required_proficiency * 100)}% expected
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
