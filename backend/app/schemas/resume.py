from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ExtractedSkillItem(BaseModel):
    skill_name: str
    normalized_name: str
    category: str
    confidence: float # calibrated 0.0 - 1.0
    evidence_context: Optional[str] = None

class ResumeAnalysisResponse(BaseModel):
    resume_id: str
    filename: str
    file_size: int
    extracted_skills: List[ExtractedSkillItem]
    skills_by_category: dict
    total_skills_found: int
    text_length: int
    uploaded_at: datetime

class ResumeResponse(BaseModel):
    id: str
    filename: str
    file_size: int
    extracted_skills: List[ExtractedSkillItem]
    uploaded_at: datetime

    class Config:
        from_attributes = True
