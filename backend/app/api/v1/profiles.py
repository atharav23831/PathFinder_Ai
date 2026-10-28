from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.session import get_db
from app.models.entities import User, StudentProfile, StudentSkillAssessment, Skill, Career
from app.schemas.profile import StudentProfileUpdate, StudentProfileResponse
from app.schemas.skill import StudentSkillAssessmentCreate, StudentSkillAssessmentResponse
from app.api.deps import get_current_user
from app.services.skill_extractor import SkillExtractor

router = APIRouter(prefix="/profiles", tags=["Student Profiles"])

@router.get("/me", response_model=StudentProfileResponse)
def get_my_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    target_career_title = None
    if profile.target_career_id:
        career = db.query(Career).filter(Career.id == profile.target_career_id).first()
        if career:
            target_career_title = career.title

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        education_level=profile.education_level,
        specialization=profile.specialization,
        academic_year=profile.academic_year,
        target_career_id=profile.target_career_id,
        target_career_title=target_career_title,
        hours_per_week=profile.hours_per_week,
        interests=profile.interests or [],
        created_at=profile.created_at,
        updated_at=profile.updated_at
    )

@router.put("/me", response_model=StudentProfileResponse)
def update_my_profile(
    profile_in: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)

    if profile_in.education_level is not None:
        profile.education_level = profile_in.education_level
    if profile_in.specialization is not None:
        profile.specialization = profile_in.specialization
    if profile_in.academic_year is not None:
        profile.academic_year = profile_in.academic_year
    if profile_in.target_career_id is not None:
        profile.target_career_id = profile_in.target_career_id
    if profile_in.hours_per_week is not None:
        profile.hours_per_week = profile_in.hours_per_week
    if profile_in.interests is not None:
        profile.interests = profile_in.interests

    db.commit()
    db.refresh(profile)

    target_career_title = None
    if profile.target_career_id:
        career = db.query(Career).filter(Career.id == profile.target_career_id).first()
        if career:
            target_career_title = career.title

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        education_level=profile.education_level,
        specialization=profile.specialization,
        academic_year=profile.academic_year,
        target_career_id=profile.target_career_id,
        target_career_title=target_career_title,
        hours_per_week=profile.hours_per_week,
        interests=profile.interests or [],
        created_at=profile.created_at,
        updated_at=profile.updated_at
    )

@router.get("/skills", response_model=List[StudentSkillAssessmentResponse])
def get_student_skills(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    results = []
    for a in assessments:
        skill = db.query(Skill).filter(Skill.id == a.skill_id).first()
        results.append(StudentSkillAssessmentResponse(
            id=a.id,
            skill_id=a.skill_id,
            skill_name=skill.name if skill else "Unknown",
            category=skill.category if skill else "General",
            proficiency_level=a.proficiency_level,
            source=a.source,
            verified=a.verified,
            updated_at=a.updated_at
        ))
    return results

@router.post("/skills", response_model=StudentSkillAssessmentResponse)
def add_or_update_student_skill(
    skill_in: StudentSkillAssessmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    target_skill = None
    if skill_in.skill_id:
        target_skill = db.query(Skill).filter(Skill.id == skill_in.skill_id).first()
    elif skill_in.skill_name:
        canon_name, category = SkillExtractor.normalize_skill_name(skill_in.skill_name)
        target_skill = db.query(Skill).filter(Skill.normalized_name == canon_name.lower()).first()
        if not target_skill:
            target_skill = Skill(
                name=canon_name,
                normalized_name=canon_name.lower(),
                category=category,
                description=f"{canon_name} competency"
            )
            db.add(target_skill)
            db.flush()

    if not target_skill:
        raise HTTPException(status_code=400, detail="Skill could not be identified or created.")

    assessment = db.query(StudentSkillAssessment).filter(
        StudentSkillAssessment.user_id == current_user.id,
        StudentSkillAssessment.skill_id == target_skill.id
    ).first()

    if assessment:
        assessment.proficiency_level = max(0.0, min(1.0, skill_in.proficiency_level))
        assessment.source = skill_in.source
    else:
        assessment = StudentSkillAssessment(
            user_id=current_user.id,
            skill_id=target_skill.id,
            proficiency_level=max(0.0, min(1.0, skill_in.proficiency_level)),
            source=skill_in.source,
            verified=False
        )
        db.add(assessment)

    db.commit()
    db.refresh(assessment)

    return StudentSkillAssessmentResponse(
        id=assessment.id,
        skill_id=target_skill.id,
        skill_name=target_skill.name,
        category=target_skill.category,
        proficiency_level=assessment.proficiency_level,
        source=assessment.source,
        verified=assessment.verified,
        updated_at=assessment.updated_at
    )
