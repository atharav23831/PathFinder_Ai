from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SkillBase(BaseModel):
    name: str
    category: str
    description: Optional[str] = None

class SkillCreate(SkillBase):
    aliases: List[str] = []

class SkillResponse(SkillBase):
    id: str
    normalized_name: str
    aliases: List[str] = []

    class Config:
        from_attributes = True

class StudentSkillAssessmentCreate(BaseModel):
    skill_id: Optional[str] = None
    skill_name: Optional[str] = None
    proficiency_level: float = 0.5 # 0.0 to 1.0
    source: str = "self_assessed" # "resume", "self_assessed", "milestone"

class StudentSkillAssessmentResponse(BaseModel):
    id: str
    skill_id: str
    skill_name: str
    category: str
    proficiency_level: float
    source: str
    verified: bool
    updated_at: datetime

    class Config:
        from_attributes = True
