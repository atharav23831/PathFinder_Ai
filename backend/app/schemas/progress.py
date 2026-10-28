from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ProgressRecordCreate(BaseModel):
    milestone_id: Optional[str] = None
    notes: Optional[str] = None

class ProgressRecordResponse(BaseModel):
    id: str
    milestone_id: Optional[str]
    completed_at: datetime
    notes: Optional[str]

    class Config:
        from_attributes = True

class StudentProgressSummary(BaseModel):
    total_milestones: int
    completed_milestones: int
    completion_percentage: float
    weekly_hours_spent: float
    skills_improved_count: int
    recent_completions: List[ProgressRecordResponse] = []
