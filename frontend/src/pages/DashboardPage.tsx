import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass, Target, Award, BookOpen, FolderGit2, Milestone,
  TrendingUp, ArrowRight, CheckCircle2, Clock, Sparkles,
  AlertCircle, ChevronRight, Play, ExternalLink, ShieldCheck
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { gapService, roadmapService, recommendationService, projectService, progressService } from '../services/api';
import { SkillGapAnalysis, Roadmap, RecommendedResource, Project, ProgressSummary } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { Skeleton } from '../components/common/Skeleton';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [gaps, setGaps] = useState<SkillGapAnalysis | null>(null);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendedResource[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [gapRes, roadmapRes, recRes, projRes, progRes] = await Promise.allSettled([
          gapService.getMyGaps(),
          roadmapService.getMyRoadmap(),
          recommendationService.getMyRecommendations(),
          projectService.recommendProjects(),
          progressService.getProgress(),
        ]);

        if (gapRes.status === 'fulfilled') setGaps(gapRes.value);
        if (roadmapRes.status === 'fulfilled') setRoadmap(roadmapRes.value);
        if (recRes.status === 'fulfilled') setRecommendations(recRes.value.courses.slice(0, 3));
        if (projRes.status === 'fulfilled') setProjects(projRes.value.slice(0, 2));
        if (progRes.status === 'fulfilled') setProgress(progRes.value);
      } catch (err) {
        console.error('Error fetching dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const totalSkills = gaps?.total_skills_count || 1;
  const matchedCount = gaps?.matched_count ?? 0;
  const partialCount = gaps?.partial_count ?? 0;
  const missingCount = gaps?.missing_count ?? 0;

  // Chart data: restrained semantic colors with neutral track for missing/unfilled
  const coverageChartData = [
    { name: 'Matched', value: matchedCount, color: '#10B981' },
    { name: 'Partial', value: partialCount, color: '#F59E0B' },
    { name: 'Remaining Gap', value: missingCount, color: '#E2E8F0' },
  ].filter(d => d.value > 0);

  // Fallback track if all are 0
  const finalChartData = coverageChartData.length > 0
    ? coverageChartData
    : [{ name: 'Unassessed', value: 1, color: '#E2E8F0' }];

  const activeMilestone = roadmap?.milestones?.find((m) => !m.completed) || roadmap?.milestones?.[0];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-96 lg:col-span-2 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 1. Welcome & Primary Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-textPrimary tracking-tight">
              {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Learner'}
            </h1>
            <span className="text-lg">👋</span>
          </div>
          <p className="text-xs sm:text-sm text-textSecondary mt-1">
            Personalized guidance calibrated for <span className="font-semibold text-textPrimary">{gaps?.career_title || 'AI/ML Engineer'}</span>.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/resume-analyzer">
            <Button variant="outline" size="sm" icon={<FolderGit2 className="w-3.5 h-3.5 text-slate-500" />}>
              Upload Resume
            </Button>
          </Link>
          <Link to="/roadmap">
            <Button variant="primary" size="sm" icon={<Play className="w-3.5 h-3.5" />}>
              Continue Curriculum
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Primary Recommended Action Highlight Banner */}
      {activeMilestone && (
        <div className="relative overflow-hidden p-5 rounded-2xl bg-white border border-brand-500/25 shadow-[0_2px_12px_-3px_rgba(99,91,255,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-5 transition-all">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-500/20 text-brand-600 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
              <Milestone className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xs font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                  Recommended Next Action
                </span>
                <span className="text-xs font-semibold text-textSecondary">
                  Week {activeMilestone.week_number} Roadmap Milestone
                </span>
              </div>
              <h2 className="text-sm sm:text-base font-bold text-textPrimary mt-1">
                {activeMilestone.title}
              </h2>
              <p className="text-xs text-textSecondary mt-0.5 line-clamp-1">
                {activeMilestone.description}
              </p>
            </div>
          </div>

          <Link to="/roadmap" className="shrink-0">
            <Button variant="primary" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />} iconPosition="right">
              Open Milestone Checklist
            </Button>
          </Link>
        </div>
      )}

      {/* 3. Four KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Target Career Goal */}
        <Card hoverable className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">Target Career Goal</span>
              <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center">
                <Target className="w-4 h-4" />
              </div>
            </div>
            <p className="text-base font-bold text-textPrimary truncate">
              {gaps?.career_title || 'AI/ML Engineer'}
            </p>
            <p className="text-xs text-textSecondary mt-0.5">Primary benchmark</p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link to="/careers" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
              Explore 8 Career Paths <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* Card 2: Weighted Skill Coverage */}
        <Card hoverable className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">Skill Readiness</span>
              <div className="w-8 h-8 rounded-lg bg-tealAccent-50 text-tealAccent-600 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-extrabold text-brand-600">
                {gaps?.weighted_coverage ?? 0}%
              </p>
              <span className="text-2xs font-semibold text-textSecondary">readiness score</span>
            </div>
            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
              <div
                className="bg-brand-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, gaps?.weighted_coverage ?? 0)}%` }}
              />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link to="/skill-gaps" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
              Review Breakdown <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* Card 3: Skills to Bridge */}
        <Card hoverable className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">Skills to Bridge</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-extrabold text-textPrimary">
                {(gaps?.partial_count ?? 0) + (gaps?.missing_count ?? 0)}
              </p>
              <span className="text-2xs font-semibold text-textSecondary">competencies</span>
            </div>
            <p className="text-xs text-textSecondary mt-1">
              {gaps?.partial_count ?? 0} partial • {gaps?.missing_count ?? 0} missing
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link to="/recommendations" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
              Find Targeted Courses <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>

        {/* Card 4: Curriculum Progress */}
        <Card hoverable className="p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-textSecondary mb-3">
              <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">Curriculum Progress</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-extrabold text-textPrimary">
                {progress?.completed_milestones ?? 0} / {progress?.total_milestones ?? (roadmap?.milestones?.length || 6)}
              </p>
              <span className="text-xs text-emerald-600 font-bold">
                {progress?.completion_percentage ?? 0}%
              </span>
            </div>
            <p className="text-xs text-textSecondary mt-1">
              {progress?.weekly_hours_spent ?? 0} curriculum hours logged
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link to="/progress" className="text-xs font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
              View Activity Log <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </Card>
      </div>

      {/* 4. Main Sections: Skill Readiness Visualization + Right Milestone Column */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Readiness Chart + Priority Actions (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader
              title="Career Readiness & Competency Distribution"
              subtitle="Mathematical audit against industry importance weights"
              action={
                <Link to="/skill-gaps">
                  <Button variant="ghost" size="sm" icon={<ChevronRight className="w-3.5 h-3.5" />} iconPosition="right">
                    Full Analysis
                  </Button>
                </Link>
              }
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                {/* Donut Chart with neutral track */}
                <div className="h-56 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={finalChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={62}
                        outerRadius={88}
                        paddingAngle={coverageChartData.length > 1 ? 3 : 0}
                        dataKey="value"
                        stroke="none"
                      >
                        {finalChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        formatter={(val: any, name: any) => [`${val} skills`, name]}
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderRadius: '10px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                          boxShadow: '0 6px 16px -2px rgba(15, 23, 42, 0.08)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center Score */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl font-black text-brand-600">
                      {gaps?.weighted_coverage ?? 0}%
                    </span>
                    <span className="text-3xs text-textSecondary uppercase font-bold tracking-wider mt-0.5">
                      Readiness
                    </span>
                  </div>
                </div>

                {/* Legend & Breakdown stats with neutral track indicators */}
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">Matched Skills</p>
                        <p className="text-3xs text-slate-500">Proficiency satisfies requirements</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      {matchedCount} / {totalSkills}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">Partially Matched</p>
                        <p className="text-3xs text-slate-500">Requires targeted reinforcement</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      {partialCount} / {totalSkills}
                    </span>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/70 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-full bg-slate-300 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-slate-800">Missing Foundations</p>
                        <p className="text-3xs text-slate-500">Neutral track / Unassessed gaps</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-800">
                      {missingCount} / {totalSkills}
                    </span>
                  </div>
                </div>
              </div>

              {/* Priority skills table */}
              <div className="mt-6 pt-5 border-t border-slate-100">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-2xs font-bold text-textSecondary uppercase tracking-wider">
                    High-Priority Skills to Bridge
                  </p>
                  <Link to="/skill-gaps" className="text-2xs font-semibold text-brand-600 hover:text-brand-700">
                    View all {totalSkills} competencies →
                  </Link>
                </div>
                <div className="space-y-2">
                  {gaps?.missing_skills?.slice(0, 3).map((item) => (
                    <div
                      key={item.skill_id}
                      className="p-3 rounded-xl bg-slate-50/60 border border-slate-200/60 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 truncate">
                        <Badge variant="missing" size="sm">Missing</Badge>
                        <span className="font-bold text-textPrimary truncate">{item.skill_name}</span>
                        <span className="text-2xs text-textSecondary hidden sm:inline">({item.category})</span>
                      </div>
                      <span className="text-2xs font-medium text-slate-500 shrink-0">
                        {Math.round(item.required_proficiency * 100)}% required • wt {item.importance.toFixed(1)}
                      </span>
                    </div>
                  ))}
                  {gaps?.partial_skills?.slice(0, 2).map((item) => (
                    <div
                      key={item.skill_id}
                      className="p-3 rounded-xl bg-slate-50/60 border border-slate-200/60 hover:bg-slate-50 transition-colors flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 truncate">
                        <Badge variant="partial" size="sm">Partial</Badge>
                        <span className="font-bold text-textPrimary truncate">{item.skill_name}</span>
                        <span className="text-2xs text-textSecondary hidden sm:inline">({item.category})</span>
                      </div>
                      <span className="text-2xs font-medium text-slate-500 shrink-0">
                        {Math.round(item.current_proficiency * 100)}% / {Math.round(item.required_proficiency * 100)}% required
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Top Ranked Courses Preview */}
          <Card>
            <CardHeader
              title="Curated Learning Recommendations"
              subtitle="Grounded in your missing competencies and prerequisite readiness"
              action={
                <Link to="/recommendations">
                  <Button variant="ghost" size="sm" icon={<ChevronRight className="w-3.5 h-3.5" />} iconPosition="right">
                    View Catalog
                  </Button>
                </Link>
              }
            />
            <CardBody>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-xl border border-slate-200/80 hover:border-brand-500/40 hover:shadow-xs bg-white transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-2xs text-textSecondary mb-2">
                        <span className="font-bold text-brand-600 truncate max-w-[65%]" title={rec.provider}>
                          {rec.provider}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-100 text-3xs font-semibold text-slate-600 shrink-0">
                          {rec.difficulty}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-textPrimary line-clamp-2 leading-snug">
                        {rec.title}
                      </h4>
                      <p className="text-2xs text-textSecondary mt-2 line-clamp-2 leading-relaxed">
                        {rec.why_recommended}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-2xs">
                      <span className="font-bold text-brand-600">
                        Fit: {Math.round(rec.score_breakdown.hybrid_score * 100)}%
                      </span>
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-textPrimary hover:text-brand-600 inline-flex items-center gap-1 transition-colors"
                      >
                        Explore <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right Column: Active Weekly Milestone & Target Project */}
        <div className="space-y-6">
          {/* Active Roadmap Milestone Card */}
          <Card className="flex flex-col justify-between">
            <div>
              <CardHeader
                title="Active Weekly Milestone"
                subtitle={`Week ${activeMilestone?.week_number || 1} • In Progress`}
                action={
                  <Badge variant="primary" size="sm">
                    {roadmap?.hours_per_week || 10}h / wk
                  </Badge>
                }
              />
              <CardBody className="space-y-4">
                <h4 className="text-sm font-bold text-textPrimary leading-snug">
                  {activeMilestone?.title || 'Core Fundamentals'}
                </h4>
                <p className="text-xs text-textSecondary leading-relaxed">
                  {activeMilestone?.description || 'Build foundations in core skills required for this career path.'}
                </p>

                <div>
                  <p className="text-3xs font-bold text-textSecondary uppercase tracking-wider mb-2">
                    Target Competencies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeMilestone?.skills_covered?.map((s) => (
                      <Badge key={s} variant="secondary" size="sm">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>

                {activeMilestone?.practice_tasks && activeMilestone.practice_tasks.length > 0 && (
                  <div>
                    <p className="text-3xs font-bold text-textSecondary uppercase tracking-wider mb-2">
                      Deliverables & Checkpoints
                    </p>
                    <ul className="space-y-1.5 text-xs text-textSecondary pl-4 list-disc">
                      {activeMilestone.practice_tasks.slice(0, 2).map((t, i) => (
                        <li key={i} className="leading-snug">{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardBody>
            </div>

            <div className="p-5 sm:p-6 pt-0">
              <Link to="/roadmap" className="block">
                <Button variant="primary" size="sm" className="w-full" icon={<ArrowRight className="w-3.5 h-3.5" />} iconPosition="right">
                  Open Learning Roadmap
                </Button>
              </Link>
            </div>
          </Card>

          {/* Featured Portfolio Project */}
          {projects.length > 0 && (
            <Card hoverable className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-2xs text-textSecondary mb-2">
                  <span className="text-3xs font-bold uppercase tracking-wider text-slate-500">
                    Recommended Project
                  </span>
                  <Badge variant="neutral" size="sm">
                    {projects[0].difficulty}
                  </Badge>
                </div>
                <h4 className="text-sm font-bold text-textPrimary leading-snug">
                  {projects[0].title}
                </h4>
                <p className="text-xs text-textSecondary mt-2 line-clamp-2 leading-relaxed">
                  {projects[0].description}
                </p>
                <div className="flex flex-wrap gap-1 mt-3">
                  {projects[0].skills_covered.slice(0, 3).map((sk) => (
                    <Badge key={sk} variant="outline" size="sm">
                      {sk}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-2xs text-slate-500 flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" />
                  ~{projects[0].estimated_hours} hrs
                </span>
                <Link to="/projects" className="font-semibold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1">
                  View Specs <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
