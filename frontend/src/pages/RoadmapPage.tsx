import React, { useState, useEffect } from 'react';
import {
  Milestone, CheckCircle2, Circle, Clock, ExternalLink, RefreshCw,
  Sparkles, Calendar, BookOpen, CheckSquare, Square, ArrowRight
} from 'lucide-react';
import { roadmapService, careerService } from '../services/api';
import { Roadmap, RoadmapMilestone, Career } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { Skeleton } from '../components/common/Skeleton';
import { useNotifications } from '../context/NotificationContext';

export const RoadmapPage: React.FC = () => {
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [careers, setCareers] = useState<Career[]>([]);
  const [selectedCareerId, setSelectedCareerId] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState(10);
  const [targetDuration, setTargetDuration] = useState(8);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const { addNotification } = useNotifications();

  useEffect(() => {
    loadRoadmap();
  }, []);

  const loadRoadmap = async () => {
    setLoading(true);
    try {
      const [r, cList] = await Promise.all([
        roadmapService.getMyRoadmap(),
        careerService.getCareers(),
      ]);
      setRoadmap(r);
      setCareers(cList);
      if (r) {
        setSelectedCareerId(r.career_id);
        setHoursPerWeek(r.hours_per_week);
        setTargetDuration(r.target_duration_weeks);
      } else if (cList.length > 0) {
        setSelectedCareerId(cList[0].id);
      }
    } catch (err) {
      console.error('Failed to load roadmap', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegenerate = async () => {
    setGenerating(true);
    try {
      const updated = await roadmapService.generateRoadmap(
        selectedCareerId || undefined,
        hoursPerWeek,
        targetDuration
      );
      setRoadmap(updated);
      addNotification({
        title: 'Roadmap Generated',
        message: `Generated custom ${targetDuration}-week curriculum for ${updated.career_title}.`,
        type: 'roadmap',
        link: '/roadmap',
      });
    } catch (err) {
      console.error('Failed to regenerate roadmap', err);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleMilestone = async (milestone: RoadmapMilestone) => {
    if (!roadmap) return;
    setUpdatingId(milestone.id);
    const newStatus = !milestone.completed;
    try {
      const updated = await roadmapService.updateMilestone(
        roadmap.id,
        milestone.id,
        newStatus
      );
      setRoadmap({
        ...roadmap,
        milestones: roadmap.milestones.map((m) =>
          m.id === milestone.id ? updated : m
        ),
      });
      if (newStatus) {
        addNotification({
          title: 'Milestone Accomplished!',
          message: `Completed "${milestone.title}" (Week ${milestone.week_number}). Great progress!`,
          type: 'roadmap',
          link: '/roadmap',
        });
      }
    } catch (err) {
      console.error('Failed to update milestone', err);
    } finally {
      setUpdatingId(null);
    }
  };

  const completedCount = roadmap?.milestones?.filter((m) => m.completed).length ?? 0;
  const totalCount = roadmap?.milestones?.length ?? 0;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // Determine current active milestone index (first incomplete milestone)
  const activeMilestoneIndex = roadmap?.milestones?.findIndex((m) => !m.completed) ?? 0;

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Prerequisite-Aware Learning Roadmap</h1>
          <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
            Personalized weekly milestones sequenced by topological dependency for <span className="font-semibold text-textPrimary">{roadmap?.career_title || 'Target Goal'}</span>
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={handleRegenerate}
          loading={generating}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          {generating ? 'Optimizing Schedule...' : 'Regenerate Roadmap'}
        </Button>
      </div>

      {/* Progress & Configurator Header Card */}
      <Card className="p-6 space-y-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-borderSubtle">
          <div className="w-full md:w-1/2">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-textSecondary uppercase tracking-wider text-2xs">Roadmap Progress</span>
              <span className="text-brand-600">{progressPercent}% ({completedCount} of {totalCount} Weeks Completed)</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-brand-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs w-full md:w-auto">
            <div>
              <label className="block text-textSecondary font-bold text-2xs uppercase mb-1">Target Role</label>
              <select
                value={selectedCareerId}
                onChange={(e) => setSelectedCareerId(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary font-semibold text-xs"
              >
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-textSecondary font-bold text-2xs uppercase mb-1">Weekly Budget</label>
              <select
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
                className="px-3 py-1.5 bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary font-semibold text-xs"
              >
                <option value={8}>8 hrs / week</option>
                <option value={10}>10 hrs / week</option>
                <option value={14}>14 hrs / week</option>
                <option value={20}>20 hrs / week</option>
              </select>
            </div>

            <div>
              <label className="block text-textSecondary font-bold text-2xs uppercase mb-1">Duration</label>
              <select
                value={targetDuration}
                onChange={(e) => setTargetDuration(parseInt(e.target.value))}
                className="px-3 py-1.5 bg-slate-50 border border-borderSubtle rounded-lg text-textPrimary font-semibold text-xs"
              >
                <option value={6}>6 Weeks</option>
                <option value={8}>8 Weeks</option>
                <option value={12}>12 Weeks</option>
              </select>
            </div>
          </div>
        </div>

        {/* Milestone Vertical Timeline */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-40 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {roadmap?.milestones?.map((m, idx) => {
              const isCurrent = idx === activeMilestoneIndex && !m.completed;
              const isCompleted = m.completed;

              return (
                <div
                  key={m.id}
                  className={`p-6 rounded-2xl border transition-all ${
                    isCompleted
                      ? 'bg-emerald-50/20 border-emerald-200'
                      : isCurrent
                      ? 'bg-white border-brand-500 shadow-sm ring-2 ring-brand-500/10'
                      : 'bg-white border-borderSubtle hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                    <div className="flex items-center gap-3.5">
                      <button
                        onClick={() => handleToggleMilestone(m)}
                        disabled={updatingId === m.id}
                        className="cursor-pointer shrink-0"
                        title={isCompleted ? 'Mark incomplete' : 'Mark completed'}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-6 h-6 text-emerald-600 fill-emerald-100" />
                        ) : (
                          <Circle className="w-6 h-6 text-slate-300 hover:text-brand-500 transition-colors" />
                        )}
                      </button>

                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant={isCompleted ? 'matched' : isCurrent ? 'primary' : 'neutral'} size="sm">
                            Week {m.week_number}
                          </Badge>
                          {isCurrent && (
                            <Badge variant="primary" size="sm">
                              Current Milestone
                            </Badge>
                          )}
                          {isCompleted && (
                            <span className="text-2xs font-bold text-emerald-700">
                              Completed • Proficiency logged
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-textPrimary mt-1">{m.title}</h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-textSecondary font-semibold sm:self-center">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{roadmap.hours_per_week}h planned</span>
                    </div>
                  </div>

                  <p className="text-xs text-textSecondary leading-relaxed pl-9 mb-4">
                    {m.description}
                  </p>

                  {/* Skills Covered Pills */}
                  <div className="pl-9 mb-4 flex flex-wrap gap-1.5">
                    {m.skills_covered.map((s) => (
                      <Badge key={s} variant="secondary" size="sm">
                        {s}
                      </Badge>
                    ))}
                  </div>

                  {/* Resources & Tasks Grid */}
                  <div className="pl-9 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-borderSubtle">
                    {/* Coursework Links */}
                    <div>
                      <span className="text-2xs font-bold text-textSecondary uppercase tracking-wider block mb-2">
                        Curriculum Resources
                      </span>
                      <div className="space-y-2">
                        {m.resources?.map((res, rIdx) => (
                          <a
                            key={rIdx}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 hover:bg-brand-50/50 border border-borderSubtle text-xs text-textPrimary font-medium transition-colors group"
                          >
                            <span className="truncate group-hover:text-brand-600">{res.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-brand-600 shrink-0 ml-2" />
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Practical Tasks & Project Milestone */}
                    <div>
                      <span className="text-2xs font-bold text-textSecondary uppercase tracking-wider block mb-2">
                        Deliverables & Checkpoints
                      </span>
                      <div className="space-y-1.5">
                        {m.practice_tasks?.map((task, tIdx) => (
                          <div key={tIdx} className="flex items-start gap-2 text-xs text-textSecondary">
                            <span className="text-brand-500 font-bold">•</span>
                            <span className="leading-snug">{task}</span>
                          </div>
                        ))}
                        {m.project_milestone && (
                          <div className="mt-2.5 p-2.5 rounded-lg bg-tealAccent-50 border border-tealAccent-500/20 text-xs text-tealAccent-800 font-medium">
                            <span className="font-bold">Project Checkpoint: </span>
                            {m.project_milestone}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
};
