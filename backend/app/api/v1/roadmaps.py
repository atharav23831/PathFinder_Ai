from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime, timezone
from typing import List, Optional
from app.db.session import get_db
from app.models.entities import (
    Roadmap, RoadmapMilestone, User, StudentProfile, Career,
    LearningResource, Project, StudentSkillAssessment, Skill, LearningProgress
)
from app.schemas.roadmap import (
    RoadmapGenerateRequest, RoadmapResponse, MilestoneResponse, MilestoneUpdate, MilestoneResource
)
from app.services.roadmap_generator import roadmap_generator
from app.services.gap_analyzer import GapAnalyzer
from app.services.llm_provider import llm_provider
from app.api.deps import get_current_user

router = APIRouter(prefix="/roadmaps", tags=["Learning Roadmaps"])

def _format_roadmap(r: Roadmap) -> RoadmapResponse:
    milestone_items = []
    for m in r.milestones:
        res_list = []
        for res_obj in (m.resources or []):
            res_list.append(MilestoneResource(
                title=res_obj.get("title", ""),
                url=res_obj.get("url", ""),
                resource_type=res_obj.get("resource_type", "Resource"),
                duration_hours=res_obj.get("duration_hours")
            ))
        milestone_items.append(MilestoneResponse(
            id=m.id,
            week_number=m.week_number,
            title=m.title,
            description=m.description,
            skills_covered=m.skills_covered or [],
            resources=res_list,
            practice_tasks=m.practice_tasks or [],
            project_milestone=m.project_milestone,
            completed=m.completed,
            completed_at=m.completed_at
        ))
    return RoadmapResponse(
        id=r.id,
        career_id=r.career_id,
        career_title=r.career.title if r.career else "Target Career",
        target_duration_weeks=r.target_duration_weeks,
        hours_per_week=r.hours_per_week,
        status=r.status,
        milestones=milestone_items,
        created_at=r.created_at,
        updated_at=r.updated_at
    )

@router.post("/generate", response_model=RoadmapResponse)
def generate_roadmap(
    req: RoadmapGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    
    career_id = req.career_id or (profile.target_career_id if profile else None)
    if not career_id:
        c = db.query(Career).first()
        if not c:
            raise HTTPException(status_code=404, detail="No careers found to generate roadmap for.")
        career_id = c.id

    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        raise HTTPException(status_code=404, detail="Career not found.")

    hours_per_week = req.hours_per_week or (profile.hours_per_week if profile else 10)
    target_weeks = req.target_duration_weeks or 8

    # Gap analysis
    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    user_assessments = {a.skill_id: a for a in assessments}
    gap_data = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments)

    # Focus milestones on missing and partial skills
    gap_items = gap_data["missing_skills"] + gap_data["partial_skills"]

    resources = db.query(LearningResource).all()
    projects = db.query(Project).all()

    # Generate milestones deterministically with prerequisite constraints
    raw_milestones = roadmap_generator.generate_roadmap(
        career=career,
        gap_items=gap_items,
        resources=resources,
        projects=projects,
        hours_per_week=hours_per_week,
        target_duration_weeks=target_weeks
    )

    # Enrich descriptions with optional LLM provider
    for m in raw_milestones:
        m["description"] = llm_provider.enrich_milestone_explanation(
            career_title=career.title,
            week_number=m["week_number"],
            skills_covered=m["skills_covered"],
            base_description=m["description"]
        )

    # Mark existing active roadmaps as archived
    db.query(Roadmap).filter(
        Roadmap.user_id == current_user.id,
        Roadmap.status == "active"
    ).update({"status": "archived"})

    # Create new persistent roadmap
    new_roadmap = Roadmap(
        user_id=current_user.id,
        career_id=career.id,
        target_duration_weeks=len(raw_milestones),
        hours_per_week=hours_per_week,
        status="active"
    )
    db.add(new_roadmap)
    db.flush()

    # Save milestones
    for m_data in raw_milestones:
        milestone = RoadmapMilestone(
            roadmap_id=new_roadmap.id,
            week_number=m_data["week_number"],
            title=m_data["title"],
            description=m_data["description"],
            skills_covered=m_data["skills_covered"],
            resources=m_data["resources"],
            practice_tasks=m_data["practice_tasks"],
            project_milestone=m_data.get("project_milestone"),
            completed=False
        )
        db.add(milestone)

    db.commit()
    db.refresh(new_roadmap)
    return _format_roadmap(new_roadmap)

@router.get("/me", response_model=RoadmapResponse)
def get_my_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    target_career_id = profile.target_career_id if profile and profile.target_career_id else None

    # Check for active roadmap matching the student's selected target career
    roadmap = None
    if target_career_id:
        roadmap = db.query(Roadmap).filter(
            Roadmap.user_id == current_user.id,
            Roadmap.career_id == target_career_id,
            Roadmap.status == "active"
        ).order_by(Roadmap.created_at.desc()).first()

    # If no roadmap exists for current target career, generate one matching the target career
    if not roadmap:
        return generate_roadmap(RoadmapGenerateRequest(career_id=target_career_id), current_user, db)

    return _format_roadmap(roadmap)

@router.get("/{roadmap_id}", response_model=RoadmapResponse)
def get_roadmap(roadmap_id: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")
    return _format_roadmap(roadmap)

@router.patch("/{roadmap_id}/milestones/{milestone_id}", response_model=MilestoneResponse)
def update_milestone_status(
    roadmap_id: str,
    milestone_id: str,
    status_update: MilestoneUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    roadmap = db.query(Roadmap).filter(Roadmap.id == roadmap_id, Roadmap.user_id == current_user.id).first()
    if not roadmap:
        raise HTTPException(status_code=404, detail="Roadmap not found.")

    milestone = db.query(RoadmapMilestone).filter(
        RoadmapMilestone.id == milestone_id,
        RoadmapMilestone.roadmap_id == roadmap.id
    ).first()
    if not milestone:
        raise HTTPException(status_code=404, detail="Milestone not found.")

    milestone.completed = status_update.completed
    milestone.completed_at = datetime.now(timezone.utc) if status_update.completed else None

    if status_update.completed:
        # Record progress
        progress_rec = LearningProgress(
            user_id=current_user.id,
            milestone_id=milestone.id,
            notes=f"Completed {milestone.title}"
        )
        db.add(progress_rec)

        # Increment proficiency for skills covered by this milestone
        for skill_name in (milestone.skills_covered or []):
            sk = db.query(Skill).filter(Skill.normalized_name == skill_name.lower()).first()
            if sk:
                assessment = db.query(StudentSkillAssessment).filter(
                    StudentSkillAssessment.user_id == current_user.id,
                    StudentSkillAssessment.skill_id == sk.id
                ).first()
                if assessment:
                    assessment.proficiency_level = min(1.0, assessment.proficiency_level + 0.15)
                    assessment.source = "milestone"
                else:
                    assessment = StudentSkillAssessment(
                        user_id=current_user.id,
                        skill_id=sk.id,
                        proficiency_level=0.55,
                        source="milestone",
                        verified=False
                    )
                    db.add(assessment)

    db.commit()
    db.refresh(milestone)

    res_list = [
        MilestoneResource(
            title=res_obj.get("title", ""),
            url=res_obj.get("url", ""),
            resource_type=res_obj.get("resource_type", "Resource"),
            duration_hours=res_obj.get("duration_hours")
        )
        for res_obj in (milestone.resources or [])
    ]

    return MilestoneResponse(
        id=milestone.id,
        week_number=milestone.week_number,
        title=milestone.title,
        description=milestone.description,
        skills_covered=milestone.skills_covered or [],
        resources=res_list,
        practice_tasks=milestone.practice_tasks or [],
        project_milestone=milestone.project_milestone,
        completed=milestone.completed,
        completed_at=milestone.completed_at
    )
