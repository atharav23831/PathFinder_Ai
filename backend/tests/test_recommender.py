import pytest
from app.services.gap_analyzer import GapAnalyzer
from app.services.recommender import HybridRecommender
from app.models.entities import Career, CareerSkill, Skill, LearningResource, ResourceSkill

def test_gap_analyzer_weighted_coverage_formula():
    career = Career(id="c1", title="Test Role", domain="AI", description="Test Description")
    skill1 = Skill(id="s1", name="Python", normalized_name="python", category="Programming")
    skill2 = Skill(id="s2", name="PyTorch", normalized_name="pytorch", category="ML")

    cs1 = CareerSkill(career_id="c1", skill_id="s1", importance=4.0, required_proficiency=0.8)
    cs1.skill = skill1
    cs2 = CareerSkill(career_id="c1", skill_id="s2", importance=2.0, required_proficiency=0.6)
    cs2.skill = skill2

    class MockAssessment:
        def __init__(self, prof, source):
            self.proficiency_level = prof
            self.source = source

    # User has 0.8 in Python (weight 4) and 0.0 in PyTorch (weight 2)
    # Expected: 100 * (4*0.8 + 2*0.0) / (4 + 2) = 100 * 3.2 / 6 = 53.3%
    user_assessments = {
        "s1": MockAssessment(0.8, "resume")
    }

    result = GapAnalyzer.analyze_gaps(career, [cs1, cs2], user_assessments)
    assert abs(result["weighted_coverage"] - 53.3) <= 0.1
    assert result["matched_count"] == 1
    assert result["missing_count"] == 1
    assert result["matched_skills"][0]["skill_name"] == "Python"
    assert result["missing_skills"][0]["skill_name"] == "PyTorch"

def test_hybrid_recommender_score_bounds():
    recommender = HybridRecommender(weight_gap=0.45, weight_semantic=0.30, weight_prereq=0.15, weight_interest=0.10)
    
    career = Career(id="c1", title="AI/ML Engineer", domain="AI", description="Deep learning and NLP systems")
    res = LearningResource(
        id="r1",
        title="PyTorch Bootcamp",
        resource_type="Tutorial",
        provider="freeCodeCamp",
        url="https://example.com",
        duration_hours=10.0,
        difficulty="Intermediate",
        description="Comprehensive PyTorch deep learning and neural network architectures",
        rating=4.9,
        prerequisites=["Python"]
    )
    sk = Skill(id="s1", name="PyTorch", normalized_name="pytorch", category="ML")
    rs = ResourceSkill(resource_id="r1", skill_id="s1", proficiency_gained=0.5)
    rs.skill = sk
    res.skills = [rs]

    # Student has Python (prerequisite satisfied) and misses PyTorch
    ranked = recommender.rank_resources(
        resources=[res],
        career=career,
        missing_skill_names=["PyTorch"],
        partial_skill_names=[],
        user_skills_map={"python": 0.8},
        student_interests=["Deep Learning"]
    )

    assert len(ranked) == 1
    item = ranked[0]
    assert 0.0 <= item["hybrid_score"] <= 1.0
    assert item["score_breakdown"]["prerequisite_readiness"] == 1.0
    assert "PyTorch" in item["why_recommended"]
