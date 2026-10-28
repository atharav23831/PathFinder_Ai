import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderGit2, Search, Filter, Clock, Code2, Bookmark, BookmarkCheck,
  CheckCircle2, ArrowRight, Layers, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react';
import { projectService } from '../services/api';
import { Project } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card, CardHeader, CardBody } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/Skeleton';
import { useToast } from '../context/ToastContext';
import { useNotifications } from '../context/NotificationContext';

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const { success, error } = useToast();
  const { addNotification } = useNotifications();

  const [projects, setProjects] = useState<Project[]>([]);
  const [recommendedProjects, setRecommendedProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState<'recommended' | 'all'>('recommended');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [projectStatusMap, setProjectStatusMap] = useState<Record<string, 'in_progress' | 'completed'>>({});
  const [startingProjectId, setStartingProjectId] = useState<string | null>(null);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, [difficultyFilter, search]);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const diff = difficultyFilter === 'All' ? undefined : difficultyFilter;
      const [allList, recList, trackingList] = await Promise.all([
        projectService.getProjects(diff, search || undefined),
        projectService.recommendProjects(),
        projectService.getMyProjectTracking().catch(() => []),
      ]);
      setProjects(allList);
      setRecommendedProjects(recList);

      const saved = new Set<string>();
      allList.forEach((p) => { if (p.is_saved) saved.add(p.id); });
      recList.forEach((p) => { if (p.is_saved) saved.add(p.id); });
      setSavedIds(saved);

      const statusMap: Record<string, 'in_progress' | 'completed'> = {};
      allList.forEach((p) => {
        if (p.project_status) statusMap[p.id] = p.project_status as 'in_progress' | 'completed';
      });
      recList.forEach((p) => {
        if (p.project_status) statusMap[p.id] = p.project_status as 'in_progress' | 'completed';
      });
      trackingList.forEach((t) => {
        statusMap[t.project_id] = t.status as 'in_progress' | 'completed';
      });
      setProjectStatusMap(statusMap);
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (projectId: string) => {
    const isSaved = savedIds.has(projectId);
    const newSet = new Set(savedIds);
    if (isSaved) {
      newSet.delete(projectId);
    } else {
      newSet.add(projectId);
      await projectService.saveProject(projectId);
    }
    setSavedIds(newSet);
  };

  const handleStartProject = async (project: Project) => {
    const currentStatus = projectStatusMap[project.id] || project.project_status;
    if (startingProjectId === project.id || currentStatus === 'in_progress' || currentStatus === 'completed') {
      return;
    }

    try {
      setStartingProjectId(project.id);

      // Authenticated persistent call to create/confirm UserProject tracking record
      const record = await projectService.startProject(project.id);

      // Update state immediately from backend-confirmed record
      setProjectStatusMap((prev) => ({
        ...prev,
        [project.id]: (record.status as 'in_progress' | 'completed') || 'in_progress',
      }));

      // Trigger in-app notification
      addNotification({
        title: 'Project Initiated',
        message: `Milestone tracking enabled for "${project.title}".`,
        type: 'roadmap',
        link: '/roadmap',
      });

      // Trigger floating feedback toast AFTER successful backend persistence
      success(
        `Started: ${project.title}`,
        'Milestone tracking is now active. Review roadmap milestones to align with this project.',
        {
          label: 'View Learning Roadmap',
          onClick: () => navigate('/roadmap'),
        }
      );
    } catch (err: any) {
      console.error('Failed to start project', err);
      error(
        'Failed to start project',
        err.response?.data?.detail || 'Please check your connection and try again.'
      );
    } finally {
      setStartingProjectId(null);
    }
  };

  const listToDisplay = activeTab === 'recommended' ? recommendedProjects : projects;

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-textPrimary tracking-tight">Portfolio Project Discovery</h1>
        <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
          Build practical systems to bridge missing competencies and build concrete evidence for employers.
        </p>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 border-b border-borderSubtle sm:border-b-0 pb-2 sm:pb-0">
          <button
            onClick={() => setActiveTab('recommended')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'recommended'
                ? 'bg-brand-500 text-white shadow-2xs'
                : 'text-textSecondary hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Gap-Targeted Projects ({recommendedProjects.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'all'
                ? 'bg-brand-500 text-white shadow-2xs'
                : 'text-textSecondary hover:bg-slate-100'
            }`}
          >
            <FolderGit2 className="w-4 h-4" />
            Full Catalog ({projects.length})
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by topic or skill..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-borderSubtle rounded-lg text-textPrimary focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-borderSubtle rounded-lg text-textPrimary"
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : listToDisplay.length === 0 ? (
        <EmptyState
          icon={FolderGit2}
          title="No projects match criteria"
          description="Try selecting a different difficulty level or clearing search."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listToDisplay.map((p) => {
            const isSaved = savedIds.has(p.id);
            const isExpanded = expandedProjectId === p.id;

            let diffVariant: 'matched' | 'partial' | 'missing' = 'partial';
            if (p.difficulty === 'Beginner') diffVariant = 'matched';
            if (p.difficulty === 'Advanced') diffVariant = 'missing';

            return (
              <Card
                key={p.id}
                hoverable
                className="p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={diffVariant} size="sm">
                        {p.difficulty}
                      </Badge>
                      <span className="text-2xs text-textSecondary flex items-center gap-1 font-semibold">
                        <Clock className="w-3 h-3" />
                        {p.estimated_hours} hrs
                      </span>
                    </div>

                    <button
                      onClick={() => handleToggleSave(p.id)}
                      className="text-slate-400 hover:text-brand-600 transition-colors p-1 cursor-pointer"
                      title={isSaved ? 'Remove Saved' : 'Save Project'}
                    >
                      {isSaved ? <BookmarkCheck className="w-4 h-4 text-brand-600" /> : <Bookmark className="w-4 h-4" />}
                    </button>
                  </div>

                  <h3 className="text-base font-bold text-textPrimary leading-snug">{p.title}</h3>
                  <p className="text-xs text-textSecondary mt-2 leading-relaxed">{p.description}</p>

                  {/* Grounded explanation */}
                  {p.why_recommended && (
                    <div className="mt-3 p-3 rounded-xl bg-brand-50/50 border border-brand-500/20 text-xs text-brand-800 leading-relaxed">
                      <span className="font-bold block mb-0.5">Why Recommended:</span>
                      {p.why_recommended}
                    </div>
                  )}

                  {/* Skills tags */}
                  <div className="mt-4">
                    <span className="text-2xs font-bold text-textSecondary uppercase tracking-wider block mb-1.5">
                      Skills Reinforced
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {p.skills_covered.map((s) => (
                        <Badge key={s} variant="outline" size="sm">
                          {s}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Objectives & Stack Toggle */}
                  <div className="mt-4">
                    <button
                      onClick={() => setExpandedProjectId(isExpanded ? null : p.id)}
                      className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Objectives' : 'View Step-by-Step Objectives & Stack'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-borderSubtle text-xs space-y-3">
                        <div>
                          <span className="font-bold text-textPrimary block mb-1">Key Objectives:</span>
                          <ul className="space-y-1 text-textSecondary pl-4 list-disc leading-relaxed">
                            {p.objectives?.map((obj, i) => (
                              <li key={i}>{obj}</li>
                            ))}
                          </ul>
                        </div>

                        {p.suggested_tech && p.suggested_tech.length > 0 && (
                          <div>
                            <span className="font-bold text-textPrimary block mb-1">Suggested Tech Stack:</span>
                            <div className="flex flex-wrap gap-1">
                              {p.suggested_tech.map((t) => (
                                <span key={t} className="px-2 py-0.5 rounded bg-white border border-slate-200 text-2xs text-textSecondary font-mono">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {(() => {
                  const status = projectStatusMap[p.id] || p.project_status;
                  const isStarted = status === 'in_progress';
                  const isCompleted = status === 'completed';

                  return (
                    <div className="mt-6 pt-4 border-t border-borderSubtle flex items-center justify-between text-xs">
                      <span className="text-2xs text-textSecondary font-semibold">
                        {isCompleted ? 'Completed Project' : isStarted ? 'Active Milestone Tracking' : 'Verified Project Brief'}
                      </span>
                      <Button
                        variant={isCompleted || isStarted ? 'secondary' : 'outline'}
                        size="sm"
                        loading={startingProjectId === p.id}
                        disabled={startingProjectId === p.id || isStarted || isCompleted}
                        onClick={() => handleStartProject(p)}
                        icon={
                          isCompleted ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
                          ) : isStarted ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <ArrowRight className="w-3.5 h-3.5" />
                          )
                        }
                        iconPosition="right"
                      >
                        {isCompleted ? 'Project Completed' : isStarted ? 'Project Active' : 'Start Project'}
                      </Button>
                    </div>
                  );
                })()}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
