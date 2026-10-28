from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.db.session import get_db
from app.models.entities import User, Career, CareerSkill, StudentProfile, StudentSkillAssessment
from app.schemas.gap import SkillGapAnalysisResponse
from app.services.gap_analyzer import GapAnalyzer
from app.api.deps import get_current_user

router = APIRouter(prefix="/skill-gaps", tags=["Skill Gap Analysis"])

class GapAnalyzeRequest(BaseModel):
    career_id: str

@router.post("/analyze", response_model=SkillGapAnalysisResponse)
def analyze_skill_gaps(
    req: GapAnalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    career = db.query(Career).filter(Career.id == req.career_id).first()
    if not career:
        raise HTTPException(status_code=404, detail="Career path not found.")

    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    user_assessments = {a.skill_id: a for a in assessments}

    analysis = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments)
    return analysis

@router.get("/me", response_model=SkillGapAnalysisResponse)
def get_my_skill_gaps(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    # If no target career set, pick the first available career or AI/ML Engineer
    career_id = profile.target_career_id if profile and profile.target_career_id else None
    if not career_id:
        first_career = db.query(Career).first()
        if not first_career:
            raise HTTPException(status_code=404, detail="No career paths are currently seeded in the database.")
        career_id = first_career.id

    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        raise HTTPException(status_code=404, detail="Career path not found.")

    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    user_assessments = {a.skill_id: a for a in assessments}

    analysis = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments)
    return analysis
