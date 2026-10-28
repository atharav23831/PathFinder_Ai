from pydantic import BaseModel
from typing import List, Optional

class SkillGapItem(BaseModel):
    skill_id: str
    skill_name: str
    category: str
    importance: float # weight w_i
    required_proficiency: float # r_i (0.0 to 1.0)
    current_proficiency: float # p_i (0.0 to 1.0)
    status: str # "matched", "partial", "missing"
    recommended_action: str
    source: Optional[str] = None # "resume", "self_assessed", "unassessed"

class SkillGapAnalysisResponse(BaseModel):
    career_id: str
    career_title: str
    weighted_coverage: float # 0.0 to 100.0
    matched_skills: List[SkillGapItem]
    partial_skills: List[SkillGapItem]
    missing_skills: List[SkillGapItem]
    total_skills_count: int
    matched_count: int
    partial_count: int
    missing_count: int
