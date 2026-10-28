import React, { useState, useEffect } from 'react';
import {
  Sparkles, BookOpen, GraduationCap, ExternalLink, Bookmark,
  BookmarkCheck, Star, ThumbsUp, ChevronDown, ChevronUp, Clock, Info, CheckCircle2, AlertTriangle
} from 'lucide-react';
import { recommendationService } from '../services/api';
import { RecommendedResource, RecommendedCareer } from '../types';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { SkeletonCard } from '../components/common/Skeleton';
import { useNotifications } from '../context/NotificationContext';

export const RecommendationsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'courses' | 'tutorials' | 'careers'>('courses');
  const [courses, setCourses] = useState<RecommendedResource[]>([]);
  const [tutorials, setTutorials] = useState<RecommendedResource[]>([]);
  const [careers, setCareers] = useState<RecommendedCareer[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [feedbackGiven, setFeedbackGiven] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const { addNotification } = useNotifications();

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const data = await recommendationService.getMyRecommendations();
      setCourses(data.courses);
      setTutorials(data.tutorials);
      setCareers(data.careers);

      const saved = new Set<string>();
      [...data.courses, ...data.tutorials].forEach((r) => {
        if (r.is_saved) saved.add(r.id);
      });
      setSavedIds(saved);
    } catch (err) {
      console.error('Failed to load recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleBookmark = async (item: RecommendedResource) => {
    const isSaved = savedIds.has(item.id);
    const newSet = new Set(savedIds);
    if (isSaved) {
      newSet.delete(item.id);
      setSavedIds(newSet);
      await recommendationService.removeItem(item.id);
    } else {
      newSet.add(item.id);
      setSavedIds(newSet);
      await recommendationService.saveItem('resource', item.id);
      addNotification({
        title: 'Resource Bookmarked',
        message: `Saved "${item.title}" to your learning inventory.`,
        type: 'roadmap',
        link: '/recommendations',
      });
    }
  };

  const handleFeedback = async (itemId: string, rating: number) => {
    try {
      await recommendationService.submitFeedback('resource', itemId, rating);
      const newFb = new Set(feedbackGiven);
      newFb.add(itemId);
      setFeedbackGiven(newFb);
      addNotification({
        title: 'Feedback Recorded',
        message: 'Your recommendation feedback helps refine semantic match scoring.',
        type: 'system',
        link: '/recommendations',
      });
    } catch (err) {
      console.error('Failed to send feedback', err);
    }
  };

  const getStageBadge = (difficulty: string) => {
    const d = difficulty?.toLowerCase() || '';
    if (d.includes('begin')) {
      return <Badge variant="outline" size="sm">Stage 1: Foundations</Badge>;
    }
    if (d.includes('inter')) {
      return <Badge variant="outline" size="sm">Stage 2: Core Competencies</Badge>;
    }
    return <Badge variant="outline" size="sm">Stage 3: Specialization</Badge>;
  };

  const listToRender = activeTab === 'courses' ? courses : tutorials;

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="text-2xl font-bold text-textPrimary tracking-tight">AI Learning Recommendations</h1>
        <p className="text-xs sm:text-sm text-textSecondary mt-0.5">
          Ranked using hybrid scoring grounded in your missing skills, prerequisite readiness, and career targets.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-borderSubtle pb-2">
        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'courses'
              ? 'bg-brand-500 text-white shadow-2xs'
              : 'text-textSecondary hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Structured Courses ({courses.length})
        </button>
        <button
          onClick={() => setActiveTab('tutorials')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'tutorials'
              ? 'bg-brand-500 text-white shadow-2xs'
              : 'text-textSecondary hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          Interactive Tutorials ({tutorials.length})
        </button>
        <button
          onClick={() => setActiveTab('careers')}
          className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'careers'
              ? 'bg-brand-500 text-white shadow-2xs'
              : 'text-textSecondary hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          Alternative Career Fits ({careers.length})
        </button>
      </div>

      {/* Resource Lists */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : activeTab === 'careers' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {careers.map((c) => (
            <Card key={c.id} hoverable className="p-6 flex flex-col justify-between">
              <div>
                <Badge variant="secondary" size="sm">{c.domain}</Badge>
                <h3 className="text-base font-bold text-textPrimary mt-1.5">{c.title}</h3>
                <p className="text-xs text-emerald-600 font-semibold mt-0.5">{c.salary_range}</p>
                <p className="text-xs text-textSecondary mt-2 leading-relaxed">{c.description}</p>

                <div className="mt-4 p-3.5 bg-slate-50 rounded-xl border border-borderSubtle flex items-center justify-between">
                  <span className="text-xs text-textSecondary font-medium">Readiness with current profile:</span>
                  <span className="text-base font-extrabold text-brand-600">{c.coverage_percentage}%</span>
                </div>

                <p className="text-xs text-slate-500 mt-3">{c.why_recommended}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-borderSubtle">
                <a
                  href="/careers"
                  className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
                >
                  Explore Requirements →
                </a>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listToRender.map((item) => {
            const isSaved = savedIds.has(item.id);
            const isExpanded = expandedId === item.id;
            const hasGivenFb = feedbackGiven.has(item.id);
            const prereqReadiness = item.score_breakdown?.prerequisite_readiness ?? 1.0;
            const hasPrereqMet = prereqReadiness >= 0.75;

            return (
              <Card
                key={item.id}
                hoverable
                className="p-6 flex flex-col justify-between"
              >
                <div>
                  {/* Top row: Provider + Hybrid Fit Badge + External Rating + Bookmark */}
                  <div className="flex items-center justify-between text-2xs text-textSecondary mb-2">
                    <span className="font-bold text-brand-600 tracking-wide">{item.provider}</span>
                    <div className="flex items-center gap-2.5">
                      <span
                        className="px-2 py-0.5 rounded-full text-2xs font-bold bg-brand-50 text-brand-700 border border-brand-200"
                        title="Hybrid AI Fit Score calculated from gap coverage, semantic match, prerequisites, and student interests"
                      >
                        Fit: {Math.round(item.score_breakdown.hybrid_score * 100)}%
                      </span>
                      <span className="flex items-center gap-1 text-amber-500 font-bold" title="External Course Rating">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        {item.rating}
                      </span>
                      <button
                        onClick={() => toggleBookmark(item)}
                        className="text-slate-400 hover:text-brand-600 transition-colors cursor-pointer p-0.5"
                        title={isSaved ? 'Remove Bookmark' : 'Save Bookmark'}
                      >
                        {isSaved ? (
                          <BookmarkCheck className="w-4 h-4 text-brand-600" />
                        ) : (
                          <Bookmark className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-textPrimary leading-snug">{item.title}</h3>

                  {/* Metadata and Stage Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-2xs text-slate-500 mt-2 mb-3">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.duration_hours}h
                    </span>
                    <span>•</span>
                    {getStageBadge(item.difficulty)}
                    <span>•</span>
                    {hasPrereqMet ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-3xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        Prerequisites Met
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-3xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        Foundations Advised
                      </span>
                    )}
                  </div>

                  {/* Grounded explanation */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-borderSubtle text-xs text-textSecondary leading-relaxed mb-4">
                    <span className="font-bold text-textPrimary block mb-0.5">Why Recommended:</span>
                    {item.why_recommended}
                  </div>

                  {/* Skills Covered Tags */}
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {item.skills_covered.map((s) => (
                      <Badge key={s} variant="secondary" size="sm">
                        {s}
                      </Badge>
                    ))}
                  </div>

                  {/* Expandable Score Breakdown */}
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1 mb-2 cursor-pointer"
                  >
                    <span>Inspect Hybrid Recommendation Formulation</span>
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isExpanded && (
                    <div className="p-3.5 rounded-xl bg-brand-50/40 border border-brand-500/20 text-xs space-y-1.5 mb-3 font-mono text-slate-700">
                      <div className="flex justify-between">
                        <span className="text-slate-600">Gap Coverage (45%):</span>
                        <span className="font-bold">{Math.round(item.score_breakdown.gap_coverage * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Semantic Alignment (30%):</span>
                        <span className="font-bold">{Math.round(item.score_breakdown.semantic_similarity * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Prerequisite Readiness (15%):</span>
                        <span className="font-bold">{Math.round(item.score_breakdown.prerequisite_readiness * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Interest Match (10%):</span>
                        <span className="font-bold">{Math.round(item.score_breakdown.interest_alignment * 100)}%</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-borderSubtle flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-2xs text-textSecondary font-medium">Helpful?</span>
                    <button
                      onClick={() => handleFeedback(item.id, 5)}
                      disabled={hasGivenFb}
                      className={`p-1 rounded hover:bg-slate-100 cursor-pointer ${
                        hasGivenFb ? 'text-brand-600 font-bold' : 'text-slate-400'
                      }`}
                      title="Rate helpful"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                    </button>
                    {hasGivenFb && <span className="text-emerald-600 text-2xs font-bold">Feedback Recorded!</span>}
                  </div>

                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="sm" icon={<ExternalLink className="w-3.5 h-3.5" />} iconPosition="right">
                      Start Learning
                    </Button>
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
