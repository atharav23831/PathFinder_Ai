from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

class MilestoneResource(BaseModel):
    title: str
    url: str
    resource_type: str
    duration_hours: Optional[float] = None

class MilestoneResponse(BaseModel):
    id: str
    week_number: int
    title: str
    description: Optional[str] = None
    skills_covered: List[str] = []
    resources: List[MilestoneResource] = []
    practice_tasks: List[str] = []
    project_milestone: Optional[str] = None
    completed: bool = False
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class RoadmapGenerateRequest(BaseModel):
    career_id: Optional[str] = None
    hours_per_week: Optional[int] = None
    target_duration_weeks: Optional[int] = None

class RoadmapResponse(BaseModel):
    id: str
    career_id: str
    career_title: str
    target_duration_weeks: int
    hours_per_week: int
    status: str
    milestones: List[MilestoneResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class MilestoneUpdate(BaseModel):
    completed: bool
