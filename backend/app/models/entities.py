import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Text, Integer, Float, Boolean, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.db.session import Base

def generate_uuid():
    return str(uuid.uuid4())

def utc_now():
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    assessments = relationship("StudentSkillAssessment", back_populates="user", cascade="all, delete-orphan")
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    roadmaps = relationship("Roadmap", back_populates="user", cascade="all, delete-orphan")
    saved_items = relationship("SavedRecommendation", back_populates="user", cascade="all, delete-orphan")
    feedback = relationship("RecommendationFeedback", back_populates="user", cascade="all, delete-orphan")
    progress_records = relationship("LearningProgress", back_populates="user", cascade="all, delete-orphan")
    user_projects = relationship("UserProject", back_populates="user", cascade="all, delete-orphan")

class StudentProfile(Base):
    __tablename__ = "student_profiles"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    education_level = Column(String(100), nullable=True) # e.g. "Undergraduate", "Graduate"
    specialization = Column(String(150), nullable=True) # e.g. "Computer Science", "Information Technology"
    academic_year = Column(String(50), nullable=True) # e.g. "3rd Year", "Final Year"
    target_career_id = Column(String(36), ForeignKey("careers.id", ondelete="SET NULL"), nullable=True)
    hours_per_week = Column(Integer, default=10)
    interests = Column(JSON, default=list) # e.g. ["Deep Learning", "Web Architecture"]
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="profile")
    target_career = relationship("Career")

class Skill(Base):
    __tablename__ = "skills"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    name = Column(String(100), unique=True, nullable=False, index=True)
    normalized_name = Column(String(100), nullable=False, index=True) # lowercase, stripped
    category = Column(String(100), nullable=False, index=True) # e.g. "Programming Languages", "Machine Learning", "Databases"
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    aliases = relationship("SkillAlias", back_populates="skill", cascade="all, delete-orphan")
    career_skills = relationship("CareerSkill", back_populates="skill", cascade="all, delete-orphan")
    resource_skills = relationship("ResourceSkill", back_populates="skill", cascade="all, delete-orphan")
    project_skills = relationship("ProjectSkill", back_populates="skill", cascade="all, delete-orphan")

class SkillAlias(Base):
    __tablename__ = "skill_aliases"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    alias = Column(String(100), unique=True, nullable=False, index=True) # e.g. "sklearn" for "scikit-learn"

    skill = relationship("Skill", back_populates="aliases")

class Career(Base):
    __tablename__ = "careers"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(150), unique=True, nullable=False, index=True)
    description = Column(Text, nullable=False)
    domain = Column(String(100), nullable=False) # e.g. "Artificial Intelligence", "Software Engineering"
    salary_range = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    career_skills = relationship("CareerSkill", back_populates="career", cascade="all, delete-orphan")

class CareerSkill(Base):
    __tablename__ = "career_skills"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    career_id = Column(String(36), ForeignKey("careers.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    importance = Column(Float, default=1.0) # weight w_i (e.g. 1.0 - 5.0)
    required_proficiency = Column(Float, default=0.7) # 0.0 - 1.0

    career = relationship("Career", back_populates="career_skills")
    skill = relationship("Skill", back_populates="career_skills")

class StudentSkillAssessment(Base):
    __tablename__ = "student_skill_assessments"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False, index=True)
    proficiency_level = Column(Float, default=0.0) # 0.0 to 1.0
    source = Column(String(50), default="self_assessed") # "resume", "self_assessed", "milestone"
    verified = Column(Boolean, default=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="assessments")
    skill = relationship("Skill")

class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(255), nullable=False)
    file_size = Column(Integer, nullable=False)
    extracted_skills = Column(JSON, default=list) # [{skill_name, category, confidence, context}]
    uploaded_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="resumes")

class LearningResource(Base):
    __tablename__ = "learning_resources"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    resource_type = Column(String(50), nullable=False) # "Course", "Tutorial", "Article", "Documentation"
    provider = Column(String(100), nullable=False) # "Coursera", "freeCodeCamp", "DeepLearning.AI", "Kaggle", etc.
    url = Column(String(500), nullable=False)
    duration_hours = Column(Float, nullable=True)
    difficulty = Column(String(50), default="Intermediate") # "Beginner", "Intermediate", "Advanced"
    description = Column(Text, nullable=False)
    rating = Column(Float, default=4.8)
    prerequisites = Column(JSON, default=list) # List of prerequisite skill names
    is_verified = Column(Boolean, default=True)

    skills = relationship("ResourceSkill", back_populates="resource", cascade="all, delete-orphan")

class ResourceSkill(Base):
    __tablename__ = "resource_skills"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    resource_id = Column(String(36), ForeignKey("learning_resources.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)
    proficiency_gained = Column(Float, default=0.5)

    resource = relationship("LearningResource", back_populates="skills")
    skill = relationship("Skill", back_populates="resource_skills")

class Project(Base):
    __tablename__ = "projects"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    difficulty = Column(String(50), default="Intermediate")
    estimated_hours = Column(Integer, default=20)
    objectives = Column(JSON, default=list) # Step-by-step milestones
    suggested_tech = Column(JSON, default=list)
    prerequisites = Column(JSON, default=list) # Required foundational skills
    learning_outcomes = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    skills = relationship("ProjectSkill", back_populates="project", cascade="all, delete-orphan")

class ProjectSkill(Base):
    __tablename__ = "project_skills"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False)
    skill_id = Column(String(36), ForeignKey("skills.id", ondelete="CASCADE"), nullable=False)

    project = relationship("Project", back_populates="skills")
    skill = relationship("Skill", back_populates="project_skills")

class Roadmap(Base):
    __tablename__ = "roadmaps"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    career_id = Column(String(36), ForeignKey("careers.id", ondelete="CASCADE"), nullable=False)
    target_duration_weeks = Column(Integer, default=8)
    hours_per_week = Column(Integer, default=10)
    status = Column(String(50), default="active") # "active", "completed", "archived"
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="roadmaps")
    career = relationship("Career")
    milestones = relationship("RoadmapMilestone", back_populates="roadmap", cascade="all, delete-orphan", order_by="RoadmapMilestone.week_number")

class RoadmapMilestone(Base):
    __tablename__ = "roadmap_milestones"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    roadmap_id = Column(String(36), ForeignKey("roadmaps.id", ondelete="CASCADE"), nullable=False)
    week_number = Column(Integer, nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    skills_covered = Column(JSON, default=list) # Skill names
    resources = Column(JSON, default=list) # [{title, url, type, duration_hours}]
    practice_tasks = Column(JSON, default=list)
    project_milestone = Column(String(255), nullable=True)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    roadmap = relationship("Roadmap", back_populates="milestones")

class SavedRecommendation(Base):
    __tablename__ = "saved_recommendations"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(50), nullable=False) # "career", "resource", "project"
    item_id = Column(String(36), nullable=False)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="saved_items")

class RecommendationFeedback(Base):
    __tablename__ = "recommendation_feedback"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    item_type = Column(String(50), nullable=False)
    item_id = Column(String(36), nullable=False)
    rating = Column(Integer, nullable=False) # 1 - 5 or thumbs up/down
    feedback_text = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    user = relationship("User", back_populates="feedback")

class LearningProgress(Base):
    __tablename__ = "learning_progress"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    milestone_id = Column(String(36), nullable=True)
    completed_at = Column(DateTime(timezone=True), default=utc_now)
    notes = Column(Text, nullable=True)

    user = relationship("User", back_populates="progress_records")

class UserProject(Base):
    __tablename__ = "user_projects"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    project_id = Column(String(36), ForeignKey("projects.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(String(50), default="in_progress", nullable=False)  # "in_progress", "completed"
    started_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    notes = Column(Text, nullable=True)

    user = relationship("User", back_populates="user_projects")
    project = relationship("Project")
