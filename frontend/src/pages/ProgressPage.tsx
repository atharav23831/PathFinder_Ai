import React, { useState, useEffect } from 'react';
import {
  TrendingUp, CheckCircle2, Clock, Award, ShieldAlert,
  Calendar, ArrowRight, RefreshCw, Filter, Sparkles
} from 'lucide-react';
import { progressService, profileService } from '../services/api';
import { ProgressSummary, StudentSkillAssessment } from '../types';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Skeleton, SkeletonCard } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';

export const ProgressPage: React.FC = () => {
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [skills, setSkills] = useState<StudentSkillAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'verified' | 'self'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prog, skList] = await Promise.all([
        progressService.getProgress(),
        profileService.getSkills(),
      ]);
      setProgress(prog);
      setSkills(skList);
    } catch (err) {
      console.error('Failed to load progress', err);
    } finally {
      setLoading(false);
    }
  };

  const verifiedSkills = skills.filter((s) => s.verified || s.source === 'resume' || s.source === 'milestone');
  const selfReportedSkills = skills.filter((s) => !s.verified && s.source !== 'resume' && s.source !== 'milestone');

  const displayedSkills = filter === 'verified' 
    ? verifiedSkills 
    : filter === 'self' 
    ? selfReportedSkills 
    : skills;

  if (loading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div>
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Progress & Evidence Inventory</h1>
          <p className="text-sm text-textSecondary mt-1">
            Auditable tracking of completed milestones, dedicated study hours, and verified competency evidence.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadData}
          icon={<RefreshCw className="w-4 h-4" />}
        >
          Refresh Data
        </Button>
      </div>

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <CardBody className="p-5">
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                Milestones Finished
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-textPrimary">
              {progress?.completed_milestones ?? 0} <span className="text-base font-normal text-textSecondary">/ {progress?.total_milestones ?? 0}</span>
            </p>
            <div className="mt-3 flex items-center justify-between">
              <div className="w-full bg-slate-100 rounded-full h-2 mr-3 overflow-hidden">
                <div 
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${progress?.completion_percentage ?? 0}%` }}
                />
              </div>
              <span className="text-xs text-emerald-600 font-bold whitespace-nowrap">
                {progress?.completion_percentage ?? 0}%
              </span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-5">
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                Curriculum Time Invested
              </span>
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-brand-600">
              {progress?.weekly_hours_spent ?? 0} <span className="text-base font-normal text-textSecondary">hrs</span>
            </p>
            <p className="text-xs text-textSecondary mt-2">
              Aggregated roadmap practice & study investment
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="p-5">
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
                Competencies Cataloged
              </span>
              <div className="w-8 h-8 rounded-lg bg-tealAccent-50 text-tealAccent-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-textPrimary">
              {skills.length}
            </p>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <Badge variant="matched" size="sm">
                {verifiedSkills.length} Verified
              </Badge>
              <Badge variant="neutral" size="sm">
                {selfReportedSkills.length} Self-Reported
              </Badge>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Verification Integrity Notice */}
      <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-3.5 text-xs text-indigo-950">
        <ShieldAlert className="w-4.5 h-4.5 text-brand-500 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold text-brand-700">Audit-Ready Evidence Separation: </span>
          PathFinder AI separates competencies into verified records (NLP-parsed from uploaded resumes or completed milestone projects) and self-declared proficiencies. Career matching weights verified competencies higher for realistic readiness calculations.
        </div>
      </div>

      {/* Competency Inventory Section */}
      <Card>
        <CardHeader 
          title="Competency Evidence Inventory"
          subtitle={`Showing ${displayedSkills.length} cataloged technical competencies`}
          action={
            <div className="flex items-center gap-1.5 bg-slate-100/80 p-0.5 rounded-lg border border-borderSubtle">
              <button
                onClick={() => setFilter('all')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filter === 'all'
                    ? 'bg-white text-textPrimary shadow-xs'
                    : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                All ({skills.length})
              </button>
              <button
                onClick={() => setFilter('verified')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filter === 'verified'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                Verified ({verifiedSkills.length})
              </button>
              <button
                onClick={() => setFilter('self')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  filter === 'self'
                    ? 'bg-white text-textPrimary shadow-xs'
                    : 'text-textSecondary hover:text-textPrimary'
                }`}
              >
                Self-Assessed ({selfReportedSkills.length})
              </button>
            </div>
          }
        />
        <CardBody className="p-6">
          {displayedSkills.length === 0 ? (
            <EmptyState
              icon={<Filter className="w-8 h-8 text-slate-400" />}
              title="No competencies found"
              description="No skills match the selected filter category."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {displayedSkills.map((s) => {
                const isVerified = s.source === 'resume' || s.source === 'milestone' || s.verified;
                return (
                  <div
                    key={s.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <span className="text-xs font-bold text-textPrimary block">
                          {s.skill_name}
                        </span>
                        <span className="text-2xs text-textSecondary">
                          {s.category || 'General Technical'}
                        </span>
                      </div>
                      <Badge 
                        variant={isVerified ? 'matched' : 'neutral'} 
                        size="sm"
                      >
                        {s.source === 'resume' ? 'Resume NLP' : s.source === 'milestone' ? 'Milestone' : 'Self-Assessed'}
                      </Badge>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs">
                      <span className="text-2xs text-textSecondary font-medium">Proficiency:</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              isVerified ? 'bg-emerald-500' : 'bg-brand-500'
                            }`}
                            style={{ width: `${Math.round(s.proficiency_level * 100)}%` }}
                          />
                        </div>
                        <span className="font-extrabold text-2xs text-textPrimary w-7 text-right">
                          {Math.round(s.proficiency_level * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>

      {/* Completed Milestone Activity Log */}
      {progress?.recent_completions && progress.recent_completions.length > 0 && (
        <Card>
          <CardHeader
            title="Completed Milestone Activity Log"
            subtitle="Verified historical records of curriculum milestones and competencies earned"
          />
          <CardBody className="p-6">
            <div className="divide-y divide-borderSubtle">
              {progress.recent_completions.map((item) => (
                <div
                  key={item.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs hover:bg-slate-50/50 rounded-lg px-2 -mx-2 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="font-semibold text-textPrimary block">
                        {item.notes || 'Roadmap Milestone Achieved'}
                      </span>
                      <span className="text-2xs text-textSecondary">
                        Milestone ID: #{(item.milestone_id || item.id).slice(0, 8)} • Evidence verified
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-textSecondary text-2xs">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {new Date(item.completed_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
