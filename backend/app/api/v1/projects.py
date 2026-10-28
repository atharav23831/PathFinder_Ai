from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List, Optional
from app.db.session import get_db
from app.models.entities import (
    Project, ProjectSkill, Skill, User, StudentProfile, StudentSkillAssessment,
    Career, SavedRecommendation, UserProject
)
from app.schemas.project import (
    ProjectResponse, ProjectSaveRequest, ProjectStartRequest,
    ProjectStatusUpdateRequest, UserProjectResponse
)
from app.services.recommender import recommender_service
from app.services.gap_analyzer import GapAnalyzer
from app.api.deps import get_current_user, get_optional_current_user

router = APIRouter(prefix="/projects", tags=["Project Discovery"])

def _format_project(
    p: Project,
    score: Optional[float] = None,
    why: Optional[str] = None,
    is_saved: bool = False,
    project_status: Optional[str] = None
) -> ProjectResponse:
    skills = [ps.skill.name for ps in p.skills if ps.skill]
    return ProjectResponse(
        id=p.id,
        title=p.title,
        description=p.description,
        difficulty=p.difficulty,
        estimated_hours=p.estimated_hours,
        objectives=p.objectives or [],
        suggested_tech=p.suggested_tech or [],
        prerequisites=p.prerequisites or [],
        learning_outcomes=p.learning_outcomes or [],
        skills_covered=skills,
        hybrid_score=score,
        why_recommended=why,
        is_saved=is_saved,
        project_status=project_status,
        created_at=p.created_at
    )

@router.get("", response_model=List[ProjectResponse])
def get_projects(
    difficulty: Optional[str] = None,
    search: Optional[str] = None,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Project)
    if difficulty:
        query = query.filter(Project.difficulty.ilike(difficulty))
    if search:
        query = query.filter(Project.title.ilike(f"%{search}%") | Project.description.ilike(f"%{search}%"))
    projects = query.order_by(Project.title).all()

    saved_ids = set()
    project_status_map = {}
    if current_user:
        saved_items = db.query(SavedRecommendation).filter(
            SavedRecommendation.user_id == current_user.id,
            SavedRecommendation.item_type == "project"
        ).all()
        saved_ids = {s.item_id for s in saved_items}

        user_projects = db.query(UserProject).filter(
            UserProject.user_id == current_user.id
        ).all()
        project_status_map = {up.project_id: up.status for up in user_projects}

    return [
        _format_project(
            p,
            is_saved=(p.id in saved_ids),
            project_status=project_status_map.get(p.id)
        )
        for p in projects
    ]

@router.get("/my-tracking", response_model=List[UserProjectResponse])
def get_my_project_tracking(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(UserProject).filter(
        UserProject.user_id == current_user.id
    ).order_by(UserProject.started_at.desc()).all()

@router.post("/recommend", response_model=List[ProjectResponse])
def recommend_projects(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    career_id = profile.target_career_id if profile else None
    career = db.query(Career).filter(Career.id == career_id).first() if career_id else db.query(Career).first()

    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    user_assessments = {a.skill_id: a for a in assessments}
    user_skills_map = {}
    for a in assessments:
        sk = db.query(Skill).filter(Skill.id == a.skill_id).first()
        if sk:
            user_skills_map[sk.name.lower()] = a.proficiency_level

    gap_data = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments) if career else None
    missing_skill_names = [s["skill_name"] for s in gap_data["missing_skills"]] if gap_data else []
    partial_skill_names = [s["skill_name"] for s in gap_data["partial_skills"]] if gap_data else []
    interests = profile.interests if profile and profile.interests else []

    all_projects = db.query(Project).all()
    saved_items = db.query(SavedRecommendation).filter(
        SavedRecommendation.user_id == current_user.id,
        SavedRecommendation.item_type == "project"
    ).all()
    saved_ids = {s.item_id for s in saved_items}

    user_projects = db.query(UserProject).filter(
        UserProject.user_id == current_user.id
    ).all()
    project_status_map = {up.project_id: up.status for up in user_projects}

    ranked = recommender_service.rank_projects(
        projects=all_projects,
        career=career,
        missing_skill_names=missing_skill_names,
        partial_skill_names=partial_skill_names,
        user_skills_map=user_skills_map,
        student_interests=interests
    )

    results = []
    for r in ranked:
        p = r["project"]
        results.append(_format_project(
            p=p,
            score=r["hybrid_score"],
            why=r["why_recommended"],
            is_saved=(p.id in saved_ids),
            project_status=project_status_map.get(p.id)
        ))
    return results

@router.post("/{project_id}/start", response_model=UserProjectResponse)
def start_project(
    project_id: str,
    req: Optional[ProjectStartRequest] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found.")

    existing = db.query(UserProject).filter(
        UserProject.user_id == current_user.id,
        UserProject.project_id == project_id
    ).first()
    if existing:
        return existing

    user_project = UserProject(
        user_id=current_user.id,
        project_id=project_id,
        status="in_progress",
        started_at=datetime.now(timezone.utc),
        notes=req.notes if req else None
    )
    db.add(user_project)
    db.commit()
    db.refresh(user_project)
    return user_project

@router.patch("/{project_id}/status", response_model=UserProjectResponse)
def update_project_status(
    project_id: str,
    req: ProjectStatusUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user_project = db.query(UserProject).filter(
        UserProject.user_id == current_user.id,
        UserProject.project_id == project_id
    ).first()
    if not user_project:
        raise HTTPException(status_code=404, detail="Project tracking record not found. Start the project first.")

    user_project.status = req.status
    if req.status == "completed":
        user_project.completed_at = datetime.now(timezone.utc)
    elif req.status == "in_progress":
        user_project.completed_at = None
    if req.notes:
        user_project.notes = req.notes

    db.commit()
    db.refresh(user_project)
    return user_project

@router.post("/{project_id}/save")
def save_project(
    project_id: str,
    req: ProjectSaveRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(SavedRecommendation).filter(
        SavedRecommendation.user_id == current_user.id,
        SavedRecommendation.item_id == project_id
    ).first()
    if existing:
        return {"message": "Project already saved.", "id": existing.id}

    saved = SavedRecommendation(
        user_id=current_user.id,
        item_type="project",
        item_id=project_id,
        notes=req.notes
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return {"message": "Project saved successfully.", "id": saved.id}
