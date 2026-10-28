import pytest
from app.services.roadmap_generator import RoadmapGenerator
from app.models.entities import Career

def test_roadmap_prerequisite_ordering():
    career = Career(id="c1", title="AI/ML Engineer", domain="AI", description="AI Engineering")

    # Missing skills mix of foundations and advanced
    gap_items = [
        {"skill_name": "Deep Learning", "importance": 5.0},
        {"skill_name": "Python", "importance": 4.5},
        {"skill_name": "PyTorch", "importance": 4.0},
        {"skill_name": "Git", "importance": 3.0},
    ]

    milestones = RoadmapGenerator.generate_roadmap(
        career=career,
        gap_items=gap_items,
        resources=[],
        projects=[],
        hours_per_week=10,
        target_duration_weeks=6
    )

    assert len(milestones) >= 2

    # Verify that Tier 1 (Python, Git) appear in early milestones before Tier 4 (Deep Learning, PyTorch)
    first_week_skills = milestones[0]["skills_covered"]
    assert "Python" in first_week_skills or "Git" in first_week_skills
