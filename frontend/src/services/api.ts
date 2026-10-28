import axios from 'axios';
import {
  User, StudentProfile, StudentSkillAssessment, Career,
  SkillGapAnalysis, RecommendedResource, RecommendedCareer,
  Project, UserProject, Roadmap, RoadmapMilestone, ProgressSummary, ResumeAnalysisResult,
  SearchResponse
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8008/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pathfinder_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (email: string, password: string): Promise<{ access_token: string; token_type: string }> => {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
  register: async (email: string, password: string, full_name: string): Promise<User> => {
    const res = await api.post('/auth/register', { email, password, full_name });
    return res.data;
  },
  getMe: async (): Promise<User> => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

export const profileService = {
  getProfile: async (): Promise<StudentProfile> => {
    const res = await api.get('/profiles/me');
    return res.data;
  },
  updateProfile: async (data: Partial<StudentProfile>): Promise<StudentProfile> => {
    const res = await api.put('/profiles/me', data);
    return res.data;
  },
  getSkills: async (): Promise<StudentSkillAssessment[]> => {
    const res = await api.get('/profiles/skills');
    return res.data;
  },
  addOrUpdateSkill: async (skill_name: string, proficiency_level: number, source: string = 'self_assessed'): Promise<StudentSkillAssessment> => {
    const res = await api.post('/profiles/skills', { skill_name, proficiency_level, source });
    return res.data;
  },
};

export const resumeService = {
  analyzeResume: async (file: File): Promise<ResumeAnalysisResult> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await api.post('/resumes/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },
  getResumes: async () => {
    const res = await api.get('/resumes');
    return res.data;
  },
  deleteResume: async (resumeId: string) => {
    const res = await api.delete(`/resumes/${resumeId}`);
    return res.data;
  },
};

export const careerService = {
  getCareers: async (search?: string, domain?: string): Promise<Career[]> => {
    const res = await api.get('/careers', { params: { search, domain } });
    return res.data;
  },
  getCareer: async (id: string): Promise<Career> => {
    const res = await api.get(`/careers/${id}`);
    return res.data;
  },
  compareCareers: async (careerIds: string[]) => {
    const res = await api.post('/careers/compare', { career_ids: careerIds });
    return res.data;
  },
};

export const gapService = {
  analyzeGap: async (careerId: string): Promise<SkillGapAnalysis> => {
    const res = await api.post('/skill-gaps/analyze', { career_id: careerId });
    return res.data;
  },
  getMyGaps: async (): Promise<SkillGapAnalysis> => {
    const res = await api.get('/skill-gaps/me');
    return res.data;
  },
};

export const recommendationService = {
  getMyRecommendations: async (): Promise<{
    careers: RecommendedCareer[];
    courses: RecommendedResource[];
    tutorials: RecommendedResource[];
  }> => {
    const res = await api.get('/recommendations/me');
    return res.data;
  },
  submitFeedback: async (item_type: string, item_id: string, rating: number, feedback_text?: string) => {
    const res = await api.post('/recommendations/feedback', { item_type, item_id, rating, feedback_text });
    return res.data;
  },
  saveItem: async (item_type: string, item_id: string) => {
    const res = await api.post('/recommendations/save', { item_type, item_id });
    return res.data;
  },
  removeItem: async (item_id: string) => {
    const res = await api.delete(`/recommendations/save/${item_id}`);
    return res.data;
  },
};

export const projectService = {
  getProjects: async (difficulty?: string, search?: string): Promise<Project[]> => {
    const res = await api.get('/projects', { params: { difficulty, search } });
    return res.data;
  },
  recommendProjects: async (): Promise<Project[]> => {
    const res = await api.post('/projects/recommend');
    return res.data;
  },
  startProject: async (projectId: string, notes?: string): Promise<UserProject> => {
    const res = await api.post(`/projects/${projectId}/start`, { notes });
    return res.data;
  },
  getMyProjectTracking: async (): Promise<UserProject[]> => {
    const res = await api.get('/projects/my-tracking');
    return res.data;
  },
  updateProjectStatus: async (projectId: string, status: string, notes?: string): Promise<UserProject> => {
    const res = await api.patch(`/projects/${projectId}/status`, { status, notes });
    return res.data;
  },
  saveProject: async (projectId: string) => {
    const res = await api.post(`/projects/${projectId}/save`, {});
    return res.data;
  },
};

export const roadmapService = {
  generateRoadmap: async (career_id?: string, hours_per_week?: number, target_duration_weeks?: number): Promise<Roadmap> => {
    const res = await api.post('/roadmaps/generate', { career_id, hours_per_week, target_duration_weeks });
    return res.data;
  },
  getMyRoadmap: async (): Promise<Roadmap> => {
    const res = await api.get('/roadmaps/me');
    return res.data;
  },
  updateMilestone: async (roadmapId: string, milestoneId: string, completed: boolean): Promise<RoadmapMilestone> => {
    const res = await api.patch(`/roadmaps/${roadmapId}/milestones/${milestoneId}`, { completed });
    return res.data;
  },
};

export const progressService = {
  getProgress: async (): Promise<ProgressSummary> => {
    const res = await api.get('/progress/me');
    return res.data;
  },
  recordProgress: async (milestoneId?: string, notes?: string) => {
    const res = await api.post('/progress', { milestone_id: milestoneId, notes });
    return res.data;
  },
};

export const searchService = {
  search: async (query: string): Promise<SearchResponse> => {
    const res = await api.get('/search', { params: { q: query } });
    return res.data;
  },
};
