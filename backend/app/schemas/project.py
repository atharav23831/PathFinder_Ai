from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ProjectBase(BaseModel):
    title: str
    description: str
    difficulty: str # Beginner, Intermediate, Advanced
    estimated_hours: int
    objectives: List[str]
    suggested_tech: List[str]
    prerequisites: List[str]
    learning_outcomes: List[str]

class ProjectResponse(ProjectBase):
    id: str
    skills_covered: List[str] = []
    hybrid_score: Optional[float] = None
    why_recommended: Optional[str] = None
    is_saved: bool = False
    project_status: Optional[str] = None # None, "in_progress", "completed"
    created_at: datetime

    class Config:
        from_attributes = True

class ProjectSaveRequest(BaseModel):
    notes: Optional[str] = None

class ProjectStartRequest(BaseModel):
    notes: Optional[str] = None

class ProjectStatusUpdateRequest(BaseModel):
    status: str # "in_progress", "completed"
    notes: Optional[str] = None

class UserProjectResponse(BaseModel):
    id: str
    user_id: str
    project_id: str
    status: str # "in_progress", "completed"
    started_at: datetime
    completed_at: Optional[datetime] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True
