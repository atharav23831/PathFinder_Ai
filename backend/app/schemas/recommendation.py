from pydantic import BaseModel
from typing import List, Optional

class ResourceScoreBreakdown(BaseModel):
    gap_coverage: float # G: 0.0 - 1.0
    semantic_similarity: float # S: 0.0 - 1.0
    prerequisite_readiness: float # C: 0.0 - 1.0
    interest_alignment: float # I: 0.0 - 1.0
    hybrid_score: float # R: 0.0 - 1.0

class RecommendedResourceItem(BaseModel):
    id: str
    title: str
    resource_type: str # Course, Tutorial, Article, Documentation
    provider: str
    url: str
    duration_hours: Optional[float]
    difficulty: str
    description: str
    rating: float
    skills_covered: List[str]
    score_breakdown: ResourceScoreBreakdown
    why_recommended: str
    is_saved: bool = False

class RecommendedCareerItem(BaseModel):
    id: str
    title: str
    domain: str
    description: str
    salary_range: Optional[str]
    coverage_percentage: float
    matched_skills_count: int
    why_recommended: str

class RecommendationListResponse(BaseModel):
    careers: List[RecommendedCareerItem] = []
    courses: List[RecommendedResourceItem] = []
    tutorials: List[RecommendedResourceItem] = []

class RecommendationFeedbackCreate(BaseModel):
    item_type: str # "career", "resource", "project"
    item_id: str
    rating: int # 1 - 5
    feedback_text: Optional[str] = None
