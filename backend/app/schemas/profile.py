from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class StudentProfileBase(BaseModel):
    education_level: Optional[str] = None
    specialization: Optional[str] = None
    academic_year: Optional[str] = None
    target_career_id: Optional[str] = None
    hours_per_week: int = 10
    interests: List[str] = []

class StudentProfileCreate(StudentProfileBase):
    pass

class StudentProfileUpdate(BaseModel):
    education_level: Optional[str] = None
    specialization: Optional[str] = None
    academic_year: Optional[str] = None
    target_career_id: Optional[str] = None
    hours_per_week: Optional[int] = None
    interests: Optional[List[str]] = None

class StudentProfileResponse(StudentProfileBase):
    id: str
    user_id: str
    target_career_title: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
