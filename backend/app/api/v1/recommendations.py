from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from pydantic import BaseModel
from app.db.session import get_db
from app.models.entities import (
    User, StudentProfile, Career, LearningResource, StudentSkillAssessment,
    SavedRecommendation, RecommendationFeedback, Skill
)
from app.schemas.recommendation import (
    RecommendationListResponse,
    RecommendedResourceItem,
    RecommendedCareerItem,
    RecommendationFeedbackCreate,
    ResourceScoreBreakdown
)
from app.services.recommender import recommender_service
from app.services.gap_analyzer import GapAnalyzer
from app.api.deps import get_current_user

router = APIRouter(prefix="/recommendations", tags=["AI Recommendations"])

class BookmarkRequest(BaseModel):
    item_type: str # "career", "resource", "project"
    item_id: str
    notes: Optional[str] = None

@router.get("/me", response_model=RecommendationListResponse)
def get_my_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(StudentProfile).filter(StudentProfile.user_id == current_user.id).first()
    career_id = profile.target_career_id if profile else None
    
    if not career_id:
        career = db.query(Career).first()
    else:
        career = db.query(Career).filter(Career.id == career_id).first()

    # Get student assessments
    assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
    user_assessments = {a.skill_id: a for a in assessments}
    user_skills_map = {}
    for a in assessments:
        sk = db.query(Skill).filter(Skill.id == a.skill_id).first()
        if sk:
            user_skills_map[sk.name.lower()] = a.proficiency_level

    # Gap analysis for target career
    gap_data = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments) if career else None
    missing_skill_names = [s["skill_name"] for s in gap_data["missing_skills"]] if gap_data else []
    partial_skill_names = [s["skill_name"] for s in gap_data["partial_skills"]] if gap_data else []

    interests = profile.interests if profile and profile.interests else []

    # Get saved item IDs to mark is_saved
    saved_items = db.query(SavedRecommendation).filter(SavedRecommendation.user_id == current_user.id).all()
    saved_item_ids = {s.item_id for s in saved_items}

    # Fetch candidate learning resources
    resources = db.query(LearningResource).all()

    ranked_resources = recommender_service.rank_resources(
        resources=resources,
        career=career,
        missing_skill_names=missing_skill_names,
        partial_skill_names=partial_skill_names,
        user_skills_map=user_skills_map,
        student_interests=interests
    )

    courses = []
    tutorials = []

    for r in ranked_resources:
        res = r["resource"]
        item = RecommendedResourceItem(
            id=res.id,
            title=res.title,
            resource_type=res.resource_type,
            provider=res.provider,
            url=res.url,
            duration_hours=res.duration_hours,
            difficulty=res.difficulty,
            description=res.description,
            rating=res.rating,
            skills_covered=r["skills_covered"],
            score_breakdown=ResourceScoreBreakdown(**r["score_breakdown"]),
            why_recommended=r["why_recommended"],
            is_saved=(res.id in saved_item_ids)
        )
        if res.resource_type in ["Course", "Specialization"]:
            courses.append(item)
        else:
            tutorials.append(item)

    # Rank other careers
    all_careers = db.query(Career).all()
    recommended_careers = []
    for c in all_careers:
        c_gap = GapAnalyzer.analyze_gaps(c, c.career_skills, user_assessments)
        why = f"{c_gap['matched_count']} skills already matched ({int(c_gap['weighted_coverage'])}% readiness)."
        recommended_careers.append(RecommendedCareerItem(
            id=c.id,
            title=c.title,
            domain=c.domain,
            description=c.description,
            salary_range=c.salary_range,
            coverage_percentage=c_gap["weighted_coverage"],
            matched_skills_count=c_gap["matched_count"],
            why_recommended=why
        ))

    recommended_careers.sort(key=lambda x: x.coverage_percentage, reverse=True)

    return RecommendationListResponse(
        careers=recommended_careers[:6],
        courses=courses[:12],
        tutorials=tutorials[:12]
    )

@router.post("/feedback", status_code=status.HTTP_201_CREATED)
def submit_feedback(
    fb_in: RecommendationFeedbackCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    feedback = RecommendationFeedback(
        user_id=current_user.id,
        item_type=fb_in.item_type,
        item_id=fb_in.item_id,
        rating=fb_in.rating,
        feedback_text=fb_in.feedback_text
    )
    db.add(feedback)
    db.commit()
    return {"message": "Thank you for your feedback!"}

@router.post("/save")
def save_recommendation(
    req: BookmarkRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(SavedRecommendation).filter(
        SavedRecommendation.user_id == current_user.id,
        SavedRecommendation.item_id == req.item_id
    ).first()
    if existing:
        return {"message": "Item already saved.", "id": existing.id}

    saved = SavedRecommendation(
        user_id=current_user.id,
        item_type=req.item_type,
        item_id=req.item_id,
        notes=req.notes
    )
    db.add(saved)
    db.commit()
    db.refresh(saved)
    return {"message": "Saved successfully.", "id": saved.id}

@router.delete("/save/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_saved_recommendation(
    item_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = db.query(SavedRecommendation).filter(
        SavedRecommendation.user_id == current_user.id,
        SavedRecommendation.item_id == item_id
    ).first()
    if saved:
        db.delete(saved)
        db.commit()
    return None
