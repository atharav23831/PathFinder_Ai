from app.schemas.auth import UserCreate, UserLogin, UserResponse, Token
from app.schemas.profile import StudentProfileCreate, StudentProfileUpdate, StudentProfileResponse
from app.schemas.skill import SkillCreate, SkillResponse, StudentSkillAssessmentCreate, StudentSkillAssessmentResponse
from app.schemas.career import CareerResponse, CareerSkillDetail, CareerCompareRequest, CareerComparisonItem
from app.schemas.gap import SkillGapItem, SkillGapAnalysisResponse
from app.schemas.recommendation import (
    ResourceScoreBreakdown,
    RecommendedResourceItem,
    RecommendedCareerItem,
    RecommendationListResponse,
    RecommendationFeedbackCreate,
)
from app.schemas.project import ProjectResponse, ProjectSaveRequest
from app.schemas.roadmap import RoadmapGenerateRequest, RoadmapResponse, MilestoneResponse, MilestoneUpdate
from app.schemas.progress import ProgressRecordCreate, ProgressRecordResponse, StudentProgressSummary
from app.schemas.resume import ExtractedSkillItem, ResumeAnalysisResponse, ResumeResponse

__all__ = [
    "UserCreate", "UserLogin", "UserResponse", "Token",
    "StudentProfileCreate", "StudentProfileUpdate", "StudentProfileResponse",
    "SkillCreate", "SkillResponse", "StudentSkillAssessmentCreate", "StudentSkillAssessmentResponse",
    "CareerResponse", "CareerSkillDetail", "CareerCompareRequest", "CareerComparisonItem",
    "SkillGapItem", "SkillGapAnalysisResponse",
    "ResourceScoreBreakdown", "RecommendedResourceItem", "RecommendedCareerItem",
    "RecommendationListResponse", "RecommendationFeedbackCreate",
    "ProjectResponse", "ProjectSaveRequest",
    "RoadmapGenerateRequest", "RoadmapResponse", "MilestoneResponse", "MilestoneUpdate",
    "ProgressRecordCreate", "ProgressRecordResponse", "StudentProgressSummary",
    "ExtractedSkillItem", "ResumeAnalysisResponse", "ResumeResponse"
]
