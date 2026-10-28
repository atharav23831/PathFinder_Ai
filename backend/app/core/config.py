from pydantic_settings import BaseSettings
from typing import List, Union
import json
import os

_backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
_default_db = f"sqlite:///{os.path.join(_backend_dir, 'pathfinder.db').replace('\\', '/')}"

class Settings(BaseSettings):
    PROJECT_NAME: str = "PathFinder AI"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    SECRET_KEY: str = "pathfinder-secret-key-development-2026-safe-secure"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database - resolves to absolute path
    DATABASE_URL: str = _default_db
    
    # Model configuration
    EMBEDDING_MODEL_NAME: str = "sentence-transformers/all-MiniLM-L6-v2"
    
    # Optional LLM
    GEMINI_API_KEY: str = ""
    GEMINI_MODEL: str = "gemini-1.5-flash"
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:3000"]
    
    # Upload limits
    MAX_RESUME_SIZE_MB: int = 10
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"

settings = Settings()
