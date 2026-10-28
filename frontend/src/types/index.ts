export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface StudentProfile {
  id: string;
  user_id: string;
  education_level?: string;
  specialization?: string;
  academic_year?: string;
  target_career_id?: string;
  target_career_title?: string;
  hours_per_week: number;
  interests: string[];
  created_at: string;
  updated_at: string;
}

export interface StudentSkillAssessment {
  id: string;
  skill_id: string;
  skill_name: string;
  category: string;
  proficiency_level: number;
  source: string;
  verified: boolean;
  updated_at: string;
}

export interface CareerSkillDetail {
  skill_id: string;
  skill_name: string;
  category: string;
  importance: number;
  required_proficiency: number;
}

export interface Career {
  id: string;
  title: string;
  description: string;
  domain: string;
  salary_range?: string;
  skills: CareerSkillDetail[];
  created_at: string;
}

export interface SkillGapItem {
  skill_id: string;
  skill_name: string;
  category: string;
  importance: number;
  required_proficiency: number;
  current_proficiency: number;
  status: 'matched' | 'partial' | 'missing';
  recommended_action: string;
  source?: string;
}

export interface SkillGapAnalysis {
  career_id: string;
  career_title: string;
  weighted_coverage: number;
  matched_skills: SkillGapItem[];
  partial_skills: SkillGapItem[];
  missing_skills: SkillGapItem[];
  total_skills_count: number;
  matched_count: number;
  partial_count: number;
  missing_count: number;
}

export interface ResourceScoreBreakdown {
  gap_coverage: number;
  semantic_similarity: number;
  prerequisite_readiness: number;
  interest_alignment: number;
  hybrid_score: number;
}

export interface RecommendedResource {
  id: string;
  title: string;
  resource_type: string;
  provider: string;
  url: string;
  duration_hours?: number;
  difficulty: string;
  description: string;
  rating: number;
  skills_covered: string[];
  score_breakdown: ResourceScoreBreakdown;
  why_recommended: string;
  is_saved: boolean;
}

export interface RecommendedCareer {
  id: string;
  title: string;
  domain: string;
  description: string;
  salary_range?: string;
  coverage_percentage: number;
  matched_skills_count: number;
  why_recommended: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: string;
  estimated_hours: number;
  objectives: string[];
  suggested_tech: string[];
  prerequisites: string[];
  learning_outcomes: string[];
  skills_covered: string[];
  hybrid_score?: number;
  why_recommended?: string;
  is_saved: boolean;
  project_status?: 'in_progress' | 'completed' | null;
  created_at: string;
}

export interface UserProject {
  id: string;
  user_id: string;
  project_id: string;
  status: 'in_progress' | 'completed';
  started_at: string;
  completed_at?: string;
  notes?: string;
}

export interface MilestoneResource {
  title: string;
  url: string;
  resource_type: string;
  duration_hours?: number;
}

export interface RoadmapMilestone {
  id: string;
  week_number: number;
  title: string;
  description?: string;
  skills_covered: string[];
  resources: MilestoneResource[];
  practice_tasks: string[];
  project_milestone?: string;
  completed: boolean;
  completed_at?: string;
}

export interface Roadmap {
  id: string;
  career_id: string;
  career_title: string;
  target_duration_weeks: number;
  hours_per_week: number;
  status: string;
  milestones: RoadmapMilestone[];
  created_at: string;
  updated_at: string;
}

export interface ProgressSummary {
  total_milestones: number;
  completed_milestones: number;
  completion_percentage: number;
  weekly_hours_spent: number;
  skills_improved_count: number;
  recent_completions: {
    id: string;
    milestone_id?: string;
    completed_at: string;
    notes?: string;
  }[];
}

export interface ExtractedSkill {
  skill_name: string;
  normalized_name: string;
  category: string;
  confidence: number;
  evidence_context?: string;
}

export interface ResumeAnalysisResult {
  resume_id: string;
  filename: string;
  file_size: number;
  extracted_skills: ExtractedSkill[];
  skills_by_category: Record<string, string[]>;
  total_skills_found: number;
  text_length: number;
  uploaded_at: string;
}

export interface SearchResultItem {
  id: string;
  type: 'career' | 'skill' | 'resource' | 'project' | 'milestone';
  title: string;
  subtitle: string;
  category: string;
  url: string;
}

export interface SearchResponse {
  query: string;
  total_results: number;
  results: SearchResultItem[];
}
