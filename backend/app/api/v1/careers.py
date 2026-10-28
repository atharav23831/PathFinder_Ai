from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.session import get_db
from app.models.entities import Career, CareerSkill, StudentSkillAssessment, User
from app.schemas.career import CareerResponse, CareerSkillDetail, CareerCompareRequest, CareerComparisonItem
from app.api.deps import get_optional_current_user
from app.services.gap_analyzer import GapAnalyzer

router = APIRouter(prefix="/careers", tags=["Career Explorer"])

def _format_career(career: Career) -> CareerResponse:
    skills = []
    for cs in career.career_skills:
        if cs.skill:
            skills.append(CareerSkillDetail(
                skill_id=cs.skill_id,
                skill_name=cs.skill.name,
                category=cs.skill.category,
                importance=cs.importance,
                required_proficiency=cs.required_proficiency
            ))
    return CareerResponse(
        id=career.id,
        title=career.title,
        description=career.description,
        domain=career.domain,
        salary_range=career.salary_range,
        skills=skills,
        created_at=career.created_at
    )

@router.get("", response_model=List[CareerResponse])
def get_careers(
    search: Optional[str] = None,
    domain: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Career)
    if domain:
        query = query.filter(Career.domain == domain)
    if search:
        query = query.filter(Career.title.ilike(f"%{search}%") | Career.description.ilike(f"%{search}%"))
    careers = query.order_by(Career.title).all()
    return [_format_career(c) for c in careers]

@router.get("/{career_id}", response_model=CareerResponse)
def get_career(career_id: str, db: Session = Depends(get_db)):
    career = db.query(Career).filter(Career.id == career_id).first()
    if not career:
        raise HTTPException(status_code=404, detail="Career path not found.")
    return _format_career(career)

@router.post("/compare", response_model=List[CareerComparisonItem])
def compare_careers(
    compare_req: CareerCompareRequest,
    current_user: Optional[User] = Depends(get_optional_current_user),
    db: Session = Depends(get_db)
):
    if len(compare_req.career_ids) == 0:
        raise HTTPException(status_code=400, detail="Please select at least one career to compare.")
    if len(compare_req.career_ids) > 3:
        raise HTTPException(status_code=400, detail="You can compare a maximum of 3 career paths simultaneously.")

    user_assessments = {}
    if current_user:
        assessments = db.query(StudentSkillAssessment).filter(StudentSkillAssessment.user_id == current_user.id).all()
        user_assessments = {a.skill_id: a for a in assessments}

    results = []
    for c_id in compare_req.career_ids:
        career = db.query(Career).filter(Career.id == c_id).first()
        if not career:
            continue

        gap_data = GapAnalyzer.analyze_gaps(career, career.career_skills, user_assessments)
        formatted = _format_career(career)
        results.append(CareerComparisonItem(
            career=formatted,
            coverage_percentage=gap_data["weighted_coverage"],
            matched_skills_count=gap_data["matched_count"],
            partial_skills_count=gap_data["partial_count"],
            missing_skills_count=gap_data["missing_count"],
        ))

    return results
