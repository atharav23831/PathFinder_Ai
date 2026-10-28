import React, { useState, useEffect } from 'react';
import {
  BarChart3, CheckCircle2, AlertCircle, HelpCircle, Calculator,
  RefreshCw, TrendingUp, Sparkles, SlidersHorizontal, Save, RotateCcw
} from 'lucide-react';
import { gapService, profileService } from '../services/api';
import { SkillGapAnalysis, SkillGapItem } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { useNotifications } from '../context/NotificationContext';

export const SkillGapPage: React.FC = () => {
  const [gaps, setGaps] = useState<SkillGapAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'matched' | 'partial' | 'missing'>('all');
  const [loading, setLoading] = useState(true);
  const [savingChanges, setSavingChanges] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Local What-If Sandbox Simulation state (skill_name -> simulated proficiency 0.0 - 1.0)
  const [simulatedProficiencies, setSimulatedProficiencies] = useState<Record<string, number>>({});

  const { addNotification } = useNotifications();

  useEffect(() => {
    loadGaps();
  }, []);

  const loadGaps = async () => {
    setLoading(true);
    try {
      const data = await gapService.getMyGaps();
      setGaps(data);
    } catch (err) {
      console.error('Failed to load gaps', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSliderChange = (skillName: string, value: number) => {
    setSimulatedProficiencies((prev) => ({
      ...prev,
      [skillName]: value,
    }));
  };

  const handleResetSimulation = () => {
    setSimulatedProficiencies({});
  };

  const handleApplyToProfile = async () => {
    setSavingChanges(true);
    setSaveSuccess(false);
    try {
      const entries = Object.entries(simulatedProficiencies);
      for (const [skillName, prof] of entries) {
        await profileService.addOrUpdateSkill(skillName, prof, 'self_assessed');
      }
      addNotification({
        title: 'Skills Profile Updated',
        message: `Applied ${entries.length} simulated competency updates to your student profile.`,
        type: 'skill',
        link: '/skill-gaps',
      });
      setSimulatedProficiencies({});
      setSaveSuccess(true);
      await loadGaps();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to apply simulated skills to profile', err);
    } finally {
      setSavingChanges(false);
    }
  };

  // Base skills list
  const baseSkills: SkillGapItem[] = gaps
    ? [...gaps.matched_skills, ...gaps.partial_skills, ...gaps.missing_skills]
    : [];

  // Compute effective skills with simulation applied
  let simulatedTotalWeight = 0;
  let simulatedWeightedScore = 0;
  let simMatchedCount = 0;
  let simPartialCount = 0;
  let simMissingCount = 0;

  const effectiveSkills = baseSkills.map((item) => {
    const isSimulated = simulatedProficiencies[item.skill_name] !== undefined;
    const currentProf = isSimulated ? simulatedProficiencies[item.skill_name] : item.current_proficiency;
    const reqProf = item.required_proficiency;

    let status: 'matched' | 'partial' | 'missing' = 'missing';
    if (currentProf >= reqProf) {
      status = 'matched';
      simMatchedCount++;
    } else if (currentProf > 0) {
      status = 'partial';
      simPartialCount++;
    } else {
      status = 'missing';
      simMissingCount++;
    }

    const weight = item.importance || 1.0;
    simulatedTotalWeight += weight;
    simulatedWeightedScore += weight * Math.min(currentProf, 1.0);

    return {
      ...item,
      current_proficiency: currentProf,
      status,
      isSimulated,
    };
  });

  const hasSimulation = Object.keys(simulatedProficiencies).length > 0;
  const simulatedCoverage = simulatedTotalWeight > 0
    ? Math.round((simulatedWeightedScore / simulatedTotalWeight) * 100)
    : (gaps?.weighted_coverage ?? 0);
  const coverageDiff = simulatedCoverage - (gaps?.weighted_coverage ?? 0);

  const displayedSkills = effectiveSkills.filter((item) => {
    if (activeTab === 'matched') return item.status === 'matched';
    if (activeTab === 'partial') return item.status === 'partial';
    if (activeTab === 'missing') return item.status === 'missing';
    return true;
  });

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Skill Gap Analysis</h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
            Mathematical competency audit against <span className="font-semibold text-textPrimary">{gaps?.career_title || 'Target Role'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={loadGaps}
            loading={loading}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Recalculate Gaps
          </Button>
        </div>
      </div>

      {/* What-If Scenario Sandbox Banner */}
      {hasSimulation && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-500/10 via-brand-500/10 to-tealAccent-500/10 border border-brand-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-brand-500 text-white shrink-0 mt-0.5">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-textPrimary">
                  What-If Scenario Sandbox Active
                </span>
                <span className="px-2 py-0.2 rounded-full text-3xs font-bold bg-brand-50 text-brand-700 border border-brand-200">
                  {Object.keys(simulatedProficiencies).length} simulated
                </span>
              </div>
              <p className="text-xs text-textSecondary mt-0.5">
                Simulated coverage:{' '}
                <span className="font-bold text-textPrimary">{simulatedCoverage}%</span>{' '}
                <span className={`font-semibold ${coverageDiff >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  ({coverageDiff >= 0 ? `+${coverageDiff}%` : `${coverageDiff}%`} vs current {gaps?.weighted_coverage}%)
                </span>. Changes are isolated to this sandbox until applied.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={handleResetSimulation}
              icon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset Sandbox
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleApplyToProfile}
              loading={savingChanges}
              icon={<Save className="w-3.5 h-3.5" />}
            >
              Apply to Profile
            </Button>
          </div>
        </div>
      )}

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Successfully applied simulated skill competencies to your real profile!
        </div>
      )}

      {/* Formula & Overall Readiness Card */}
      <Card className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="space-y-1.5">
            <span className="text-2xs font-bold uppercase tracking-wider text-brand-600">
              {hasSimulation ? 'Simulated Career Readiness' : 'Career Readiness Score'}
            </span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-4xl font-extrabold text-brand-600">
                {hasSimulation ? simulatedCoverage : (gaps?.weighted_coverage ?? 0)}%
              </span>
              <span className="text-2xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                {hasSimulation ? simMatchedCount : (gaps?.matched_count ?? 0)} of {effectiveSkills.length} Requirements Met
              </span>
            </div>
            <p className="text-2xs text-textSecondary pt-1 leading-relaxed">
              Distinguishes verified resume evidence from self-reported proficiency. Not an employability score.
            </p>
          </div>

          <div className="lg:col-span-2 p-4 rounded-xl bg-slate-50 border border-borderSubtle">
            <div className="flex items-center gap-2 mb-2">
              <Calculator className="w-4 h-4 text-brand-500" />
              <span className="text-xs font-bold text-textPrimary">Weighted Skill Coverage Formulation</span>
            </div>
            <div className="text-xs font-mono bg-white p-2.5 rounded-lg border border-borderSubtle text-slate-700 overflow-x-auto">
              Coverage = 100 × [ ∑ (weight_i × proficiency_i) ] / [ ∑ weight_i ]
            </div>
            <p className="text-2xs text-textSecondary mt-2">
              Where <code className="text-slate-800 font-semibold">weight_i</code> reflects industry importance (1.0 to 5.0) and <code className="text-slate-800 font-semibold">proficiency_i</code> is on a calibrated 0.0 to 1.0 scale.
            </p>
          </div>
        </div>
      </Card>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-borderSubtle">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'all'
              ? 'bg-brand-500 text-white shadow-2xs'
              : 'text-textSecondary hover:bg-slate-100'
          }`}
        >
          All Competencies ({effectiveSkills.length})
        </button>
        <button
          onClick={() => setActiveTab('matched')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'matched'
              ? 'bg-emerald-600 text-white shadow-2xs'
              : 'text-emerald-700 bg-emerald-50/70 hover:bg-emerald-100'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Matched ({hasSimulation ? simMatchedCount : (gaps?.matched_count ?? 0)})
        </button>
        <button
          onClick={() => setActiveTab('partial')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'partial'
              ? 'bg-amber-600 text-white shadow-2xs'
              : 'text-amber-700 bg-amber-50/70 hover:bg-amber-100'
          }`}
        >
          <AlertCircle className="w-3.5 h-3.5" />
          Partially Matched ({hasSimulation ? simPartialCount : (gaps?.partial_count ?? 0)})
        </button>
        <button
          onClick={() => setActiveTab('missing')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
            activeTab === 'missing'
              ? 'bg-rose-600 text-white shadow-2xs'
              : 'text-rose-700 bg-rose-50/70 hover:bg-rose-100'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Missing Foundations ({hasSimulation ? simMissingCount : (gaps?.missing_count ?? 0)})
        </button>
      </div>

      {/* Gap Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-[760px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-borderSubtle text-textSecondary uppercase tracking-wider font-bold text-2xs">
              <tr>
                <th className="py-3.5 px-4">Skill & Category</th>
                <th className="py-3.5 px-4">Career Weight</th>
                <th className="py-3.5 px-4">Required vs Current</th>
                <th className="py-3.5 px-4">Match Status</th>
                <th className="py-3.5 px-4">Recommended Next Action</th>
                <th className="py-3.5 px-4 text-right">
                  <div>Interactive Simulator</div>
                  <div className="text-3xs font-normal normal-case text-slate-400">Sandbox What-If</div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderSubtle">
              {displayedSkills.map((item) => {
                const reqProfPct = Math.round(item.required_proficiency * 100);
                const curProfPct = Math.round(item.current_proficiency * 100);

                let badgeVariant: 'matched' | 'partial' | 'missing' = 'missing';
                let icon = <HelpCircle className="w-3 h-3" />;
                let label = 'Missing';

                if (item.status === 'matched') {
                  badgeVariant = 'matched';
                  icon = <CheckCircle2 className="w-3 h-3" />;
                  label = 'Matched';
                } else if (item.status === 'partial') {
                  badgeVariant = 'partial';
                  icon = <AlertCircle className="w-3 h-3" />;
                  label = 'Partial Match';
                }

                return (
                  <tr key={item.skill_id} className={`hover:bg-slate-50/50 transition-colors ${item.isSimulated ? 'bg-indigo-50/20' : ''}`}>
                    <td className="py-4 px-4 font-bold text-textPrimary">
                      <div className="flex items-center gap-1.5">
                        <span>{item.skill_name}</span>
                        {item.isSimulated && (
                          <span className="text-3xs font-bold px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700">
                            Simulated
                          </span>
                        )}
                      </div>
                      <span className="text-2xs text-textSecondary font-normal">{item.category}</span>
                    </td>

                    <td className="py-4 px-4 text-textSecondary">
                      <span className="font-bold text-textPrimary">{item.importance.toFixed(1)}</span> / 5.0
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="font-bold text-textPrimary">{curProfPct}%</span>
                        <span className="text-slate-400">/</span>
                        <span className="text-slate-500 font-medium">{reqProfPct}% required</span>
                      </div>
                      <div className="w-28 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            item.status === 'matched'
                              ? 'bg-emerald-500'
                              : item.status === 'partial'
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${Math.min(100, (curProfPct / Math.max(1, reqProfPct)) * 100)}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <Badge variant={badgeVariant} size="sm" icon={icon}>
                        {label}
                      </Badge>
                    </td>

                    <td className="py-4 px-4 text-textSecondary max-w-xs leading-relaxed">
                      {item.recommended_action}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <input
                          type="range"
                          min="0.0"
                          max="1.0"
                          step="0.05"
                          value={item.current_proficiency}
                          onChange={(e) => handleSliderChange(item.skill_name, parseFloat(e.target.value))}
                          className="w-24 accent-brand-500 cursor-pointer"
                          title="Simulate adjusted proficiency in What-If sandbox"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
