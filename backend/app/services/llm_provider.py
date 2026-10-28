import json
import logging
from typing import Optional, Dict, Any
from app.core.config import settings

logger = logging.getLogger(__name__)

class RoadmapExplanationProvider:
    """
    Optional LLM provider abstraction for enhancing roadmap milestone explanations.
    Falls back gracefully to deterministic templates if GEMINI_API_KEY is not set or network fails.
    """
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.model_name = settings.GEMINI_MODEL

    def enrich_milestone_explanation(
        self,
        career_title: str,
        week_number: int,
        skills_covered: list,
        base_description: str
    ) -> str:
        """
        Enhances milestone explanation. Always safe and falls back to deterministic text.
        """
        if not self.api_key:
            return base_description

        try:
            import httpx
            prompt = (
                f"You are a computer science curriculum mentor. Provide a concise 2-sentence pedagogical explanation "
                f"for week {week_number} of a roadmap for {career_title}. "
                f"Skills covered: {', '.join(skills_covered)}. Explain why these skills are critical for this career. "
                f"Do not invent URLs."
            )
            
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{self.model_name}:generateContent?key={self.api_key}"
            payload = {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.2, "maxOutputTokens": 150}
            }
            
            response = httpx.post(url, json=payload, timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"].strip()
                if text:
                    return text
        except Exception as e:
            logger.warning(f"LLM enhancement failed ({e}); using deterministic fallback.")

        return base_description

llm_provider = RoadmapExplanationProvider()
