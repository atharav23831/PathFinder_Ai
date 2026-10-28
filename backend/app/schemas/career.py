from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class CareerSkillDetail(BaseModel):
    skill_id: str
    skill_name: str
    category: str
    importance: float # 1.0 to 5.0
    required_proficiency: float # 0.0 to 1.0

class CareerBase(BaseModel):
    title: str
    description: str
    domain: str
    salary_range: Optional[str] = None

class CareerResponse(CareerBase):
    id: str
    skills: List[CareerSkillDetail] = []
    created_at: datetime

    class Config:
        from_attributes = True

class CareerCompareRequest(BaseModel):
    career_ids: List[str]

class CareerComparisonItem(BaseModel):
    career: CareerResponse
    coverage_percentage: float
    matched_skills_count: int
    missing_skills_count: int
    partial_skills_count: int
