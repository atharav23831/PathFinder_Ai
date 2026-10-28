from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.entities import User, LearningProgress, Roadmap, RoadmapMilestone, StudentSkillAssessment
from app.schemas.progress import ProgressRecordCreate, ProgressRecordResponse, StudentProgressSummary
from app.api.deps import get_current_user

router = APIRouter(prefix="/progress", tags=["Progress Tracking"])

@router.get("/me", response_model=StudentProgressSummary)
def get_my_progress(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    active_roadmap = db.query(Roadmap).filter(
        Roadmap.user_id == current_user.id,
        Roadmap.status == "active"
    ).order_by(Roadmap.created_at.desc()).first()

    total_milestones = 0
    completed_milestones = 0

    if active_roadmap:
        total_milestones = len(active_roadmap.milestones)
        completed_milestones = sum(1 for m in active_roadmap.milestones if m.completed)

    completion_pct = round(100.0 * completed_milestones / max(1, total_milestones), 1) if total_milestones > 0 else 0.0

    recent_records = db.query(LearningProgress).filter(
        LearningProgress.user_id == current_user.id
    ).order_by(LearningProgress.completed_at.desc()).limit(10).all()

    skills_count = db.query(StudentSkillAssessment).filter(
        StudentSkillAssessment.user_id == current_user.id,
        StudentSkillAssessment.proficiency_level > 0.0
    ).count()

    hours_spent = completed_milestones * (active_roadmap.hours_per_week if active_roadmap else 10)

    return StudentProgressSummary(
        total_milestones=total_milestones,
        completed_milestones=completed_milestones,
        completion_percentage=completion_pct,
        weekly_hours_spent=float(hours_spent),
        skills_improved_count=skills_count,
        recent_completions=[
            ProgressRecordResponse(
                id=r.id,
                milestone_id=r.milestone_id,
                completed_at=r.completed_at,
                notes=r.notes
            )
            for r in recent_records
        ]
    )

@router.post("", response_model=ProgressRecordResponse, status_code=status.HTTP_201_CREATED)
def record_progress(
    record_in: ProgressRecordCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    rec = LearningProgress(
        user_id=current_user.id,
        milestone_id=record_in.milestone_id,
        notes=record_in.notes
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return ProgressRecordResponse(
        id=rec.id,
        milestone_id=rec.milestone_id,
        completed_at=rec.completed_at,
        notes=rec.notes
    )
