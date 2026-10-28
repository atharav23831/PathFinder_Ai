from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session
from typing import List, Dict
from collections import defaultdict
from app.db.session import get_db
from app.models.entities import User, Resume, Skill, StudentSkillAssessment
from app.schemas.resume import ResumeAnalysisResponse, ResumeResponse, ExtractedSkillItem
from app.services.resume_parser import ResumeParser, ResumeParseError
from app.services.skill_extractor import SkillExtractor
from app.api.deps import get_current_user
from app.core.config import settings

router = APIRouter(prefix="/resumes", tags=["Resumes & NLP Analysis"])

@router.post("/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate file extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF resume files (.pdf) are supported."
        )

    # Read bytes and check size limit (e.g. 10MB)
    content = await file.read()
    max_bytes = settings.MAX_RESUME_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File exceeds maximum allowed size of {settings.MAX_RESUME_SIZE_MB}MB."
        )

    # Extract text using pdfplumber safely
    try:
        text, page_count = ResumeParser.extract_text_from_bytes(content, file.filename)
    except ResumeParseError as e:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to parse resume content."
        )

    # Extract technical skills using controlled vocabulary & alias matching
    extracted = SkillExtractor.extract_skills_from_text(text)

    # Group skills by category for UI presentation
    skills_by_category = defaultdict(list)
    for s in extracted:
        skills_by_category[s["category"]].append(s["skill_name"])

    # Persist resume record (without storing full raw text to respect data privacy)
    resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        file_size=len(content),
        extracted_skills=extracted
    )
    db.add(resume)
    db.flush()

    # Automatically synchronize detected skills into student assessments
    for item in extracted:
        skill_name = item["skill_name"]
        category = item["category"]
        skill_obj = db.query(Skill).filter(Skill.normalized_name == skill_name.lower()).first()
        if not skill_obj:
            skill_obj = Skill(
                name=skill_name,
                normalized_name=skill_name.lower(),
                category=category,
                description=f"{skill_name} skill"
            )
            db.add(skill_obj)
            db.flush()

        assessment = db.query(StudentSkillAssessment).filter(
            StudentSkillAssessment.user_id == current_user.id,
            StudentSkillAssessment.skill_id == skill_obj.id
        ).first()

        if not assessment:
            # New skill inferred from resume with default initial proficiency 0.70
            assessment = StudentSkillAssessment(
                user_id=current_user.id,
                skill_id=skill_obj.id,
                proficiency_level=0.70,
                source="resume",
                verified=False
            )
            db.add(assessment)
        elif assessment.source == "unassessed":
            assessment.proficiency_level = 0.70
            assessment.source = "resume"

    db.commit()
    db.refresh(resume)

    return ResumeAnalysisResponse(
        resume_id=resume.id,
        filename=resume.filename,
        file_size=resume.file_size,
        extracted_skills=[ExtractedSkillItem(**s) for s in extracted],
        skills_by_category=dict(skills_by_category),
        total_skills_found=len(extracted),
        text_length=len(text),
        uploaded_at=resume.uploaded_at
    )

@router.get("", response_model=List[ResumeResponse])
def list_my_resumes(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.uploaded_at.desc()).all()
    return resumes

@router.delete("/{resume_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(status_code=404, detail="Resume record not found.")

    db.delete(resume)
    db.flush()

    # Audit remaining resumes for current user
    remaining_resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()
    if not remaining_resumes:
        # No resumes remain: transition all resume-attributed skills to self_assessed so provenance is never fabricated
        db.query(StudentSkillAssessment).filter(
            StudentSkillAssessment.user_id == current_user.id,
            StudentSkillAssessment.source == "resume"
        ).update({"source": "self_assessed", "verified": False})
    else:
        # Collect skill names still present in remaining resumes
        remaining_skill_names = set()
        for r in remaining_resumes:
            for s in (r.extracted_skills or []):
                remaining_skill_names.add(s.get("skill_name", "").lower())
        
        # Any resume-sourced assessment not in remaining resumes is downgraded to self_assessed
        user_assessments = db.query(StudentSkillAssessment).filter(
            StudentSkillAssessment.user_id == current_user.id,
            StudentSkillAssessment.source == "resume"
        ).all()
        for a in user_assessments:
            sk = db.query(Skill).filter(Skill.id == a.skill_id).first()
            if sk and sk.name.lower() not in remaining_skill_names:
                a.source = "self_assessed"
                a.verified = False

    db.commit()
    return None
