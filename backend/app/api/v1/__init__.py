from fastapi import APIRouter
from app.api.v1.auth import router as auth_router
from app.api.v1.profiles import router as profiles_router
from app.api.v1.resumes import router as resumes_router
from app.api.v1.careers import router as careers_router
from app.api.v1.skill_gaps import router as skill_gaps_router
from app.api.v1.recommendations import router as recommendations_router
from app.api.v1.projects import router as projects_router
from app.api.v1.roadmaps import router as roadmaps_router
from app.api.v1.progress import router as progress_router
from app.api.v1.health import router as health_router
from app.api.v1.search import router as search_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(profiles_router)
api_router.include_router(resumes_router)
api_router.include_router(careers_router)
api_router.include_router(skill_gaps_router)
api_router.include_router(recommendations_router)
api_router.include_router(projects_router)
api_router.include_router(roadmaps_router)
api_router.include_router(progress_router)
api_router.include_router(health_router)
api_router.include_router(search_router)
