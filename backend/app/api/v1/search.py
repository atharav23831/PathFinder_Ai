from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from pydantic import BaseModel
from app.db.session import get_db
from app.models.entities import Career, Skill, LearningResource, Project, Roadmap, RoadmapMilestone, User
from app.api.deps import get_current_user

router = APIRouter(prefix="/search", tags=["Global Search"])

class SearchResultItem(BaseModel):
    id: str
    type: str # "career", "skill", "resource", "project", "milestone"
    title: str
    subtitle: str
    category: str
    url: str

class SearchResponse(BaseModel):
    query: str
    total_results: int
    results: List[SearchResultItem]

@router.get("", response_model=SearchResponse)
def global_search(
    q: str = Query(..., min_length=1, description="Search query string"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query_str = q.strip().lower()
    results: List[SearchResultItem] = []

    # 1. Careers (Match title, domain, description)
    careers = db.query(Career).filter(
        or_(
            Career.title.ilike(f"%{query_str}%"),
            Career.domain.ilike(f"%{query_str}%"),
            Career.description.ilike(f"%{query_str}%")
        )
    ).limit(5).all()

    for c in careers:
        results.append(SearchResultItem(
            id=c.id,
            type="career",
            title=c.title,
            subtitle=f"{c.domain} • {c.salary_range}",
            category="Careers",
            url=f"/careers"
        ))

    # 2. Skills (Match name, category)
    skills = db.query(Skill).filter(
        or_(
            Skill.name.ilike(f"%{query_str}%"),
            Skill.category.ilike(f"%{query_str}%")
        )
    ).limit(6).all()

    for s in skills:
        results.append(SearchResultItem(
            id=s.id,
            type="skill",
            title=s.name,
            subtitle=f"Competency • {s.category}",
            category="Skills",
            url=f"/skill-gaps"
        ))

    # 3. Learning Resources (Match title, provider, description)
    resources = db.query(LearningResource).filter(
        or_(
            LearningResource.title.ilike(f"%{query_str}%"),
            LearningResource.provider.ilike(f"%{query_str}%"),
            LearningResource.description.ilike(f"%{query_str}%")
        )
    ).limit(6).all()

    for r in resources:
        results.append(SearchResultItem(
            id=r.id,
            type="resource",
            title=r.title,
            subtitle=f"{r.provider} • {r.resource_type} ({r.difficulty})",
            category="Learning Resources",
            url=f"/recommendations"
        ))

    # 4. Projects (Match title, description, suggested tech)
    projects = db.query(Project).filter(
        or_(
            Project.title.ilike(f"%{query_str}%"),
            Project.description.ilike(f"%{query_str}%"),
            Project.difficulty.ilike(f"%{query_str}%")
        )
    ).limit(5).all()

    for p in projects:
        results.append(SearchResultItem(
            id=p.id,
            type="project",
            title=p.title,
            subtitle=f"Project • {p.difficulty} ({p.estimated_hours}h)",
            category="Projects",
            url=f"/projects"
        ))

    # 5. Roadmap Milestones for current user
    user_roadmaps = db.query(Roadmap).filter(Roadmap.user_id == current_user.id, Roadmap.status == "active").all()
    if user_roadmaps:
        roadmap_ids = [r.id for r in user_roadmaps]
        milestones = db.query(RoadmapMilestone).filter(
            RoadmapMilestone.roadmap_id.in_(roadmap_ids),
            or_(
                RoadmapMilestone.title.ilike(f"%{query_str}%"),
                RoadmapMilestone.description.ilike(f"%{query_str}%")
            )
        ).limit(4).all()

        for m in milestones:
            results.append(SearchResultItem(
                id=m.id,
                type="milestone",
                title=m.title,
                subtitle=f"Week {m.week_number} Roadmap Milestone",
                category="Milestones",
                url=f"/roadmap"
            ))

    return SearchResponse(
        query=q,
        total_results=len(results),
        results=results
    )
