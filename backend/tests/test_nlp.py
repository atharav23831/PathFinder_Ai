import pytest
from app.services.skill_extractor import SkillExtractor, CONTROLLED_SKILL_VOCABULARY
from app.services.resume_parser import ResumeParser, ResumeParseError

def test_controlled_skill_vocabulary_size():
    assert len(CONTROLLED_SKILL_VOCABULARY) >= 40

def test_skill_alias_normalization():
    canon, cat = SkillExtractor.normalize_skill_name("sklearn")
    assert canon == "scikit-learn"
    assert cat == "Machine Learning & AI"

    canon, cat = SkillExtractor.normalize_skill_name("postgres")
    assert canon == "PostgreSQL"
    assert cat == "Databases"

    canon, cat = SkillExtractor.normalize_skill_name("react.js")
    assert canon == "React"

    canon, cat = SkillExtractor.normalize_skill_name("k8s")
    assert canon == "Kubernetes"

def test_extract_skills_from_sample_text():
    sample_resume_text = """
    Software Engineer with 2 years of experience in Python, FastAPI, and PostgreSQL.
    Proficient in building RESTful APIs and containerizing services with Docker.
    Hands-on exposure to machine learning using scikit-learn and Pandas.
    """
    extracted = SkillExtractor.extract_skills_from_text(sample_resume_text)
    names = {s["skill_name"] for s in extracted}
    
    assert "Python" in names
    assert "FastAPI" in names
    assert "PostgreSQL" in names
    assert "Docker" in names
    assert "scikit-learn" in names
    assert "Pandas" in names
    assert "RESTful APIs" in names

    # Verify confidence calibrations
    for s in extracted:
        assert 0.8 <= s["confidence"] <= 1.0
        assert s["evidence_context"] is not None

def test_empty_resume_raises_error():
    with pytest.raises(ResumeParseError):
        ResumeParser.extract_text_from_bytes(b"", "empty.pdf")
