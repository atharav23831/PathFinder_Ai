import logging
from typing import List, Dict, Union, Optional
import numpy as np

logger = logging.getLogger(__name__)

class SemanticMatcher:
    _instance = None
    _model = None
    _cache: Dict[str, np.ndarray] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(SemanticMatcher, cls).__new__(cls)
            cls._instance._initialize_model()
        return cls._instance

    def _initialize_model(self):
        """
        Lazily initialize the sentence-transformers model locally.
        """
        try:
            from sentence_transformers import SentenceTransformer
            from app.core.config import settings
            logger.info(f"Loading local embedding model: {settings.EMBEDDING_MODEL_NAME}")
            self._model = SentenceTransformer(settings.EMBEDDING_MODEL_NAME)
            logger.info("SentenceTransformer model loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformer model ({str(e)}). Fallback vectorizer will be used.")
            self._model = None

    def encode_text(self, text: str) -> np.ndarray:
        """
        Encode a single string into a normalized embedding vector with caching.
        """
        cleaned = text.strip()
        if not cleaned:
            return np.zeros(384, dtype=np.float32)

        if cleaned in self._cache:
            return self._cache[cleaned]

        if self._model is not None:
            try:
                embedding = self._model.encode(cleaned, normalize_embeddings=True)
                embedding = np.array(embedding, dtype=np.float32)
                self._cache[cleaned] = embedding
                return embedding
            except Exception as e:
                logger.error(f"Error generating embedding with model: {e}")

        # Fallback pseudo-embedding based on deterministic character/word n-grams
        embedding = self._fallback_pseudo_embedding(cleaned)
        self._cache[cleaned] = embedding
        return embedding

    def _fallback_pseudo_embedding(self, text: str) -> np.ndarray:
        """
        Deterministic normalized vector fallback for offline/low-resource situations.
        """
        vec = np.zeros(384, dtype=np.float32)
        words = text.lower().split()
        for idx, word in enumerate(words):
            h = hash(word) % 384
            vec[h] += 1.0 / (idx + 1)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        return vec

    def compute_similarity(self, text1: str, text2: str) -> float:
        """
        Compute cosine similarity between two texts (normalized embeddings).
        Returns a float between 0.0 and 1.0.
        """
        v1 = self.encode_text(text1)
        v2 = self.encode_text(text2)
        dot_val = float(np.dot(v1, v2))
        return float(np.clip(dot_val, 0.0, 1.0))

    def compute_batch_similarities(self, query: str, candidates: List[str]) -> List[float]:
        """
        Compute similarity between a single query and a list of candidates.
        """
        if not candidates:
            return []
        q_vec = self.encode_text(query)
        cand_vecs = np.array([self.encode_text(c) for c in candidates])
        sims = np.dot(cand_vecs, q_vec)
        return [float(np.clip(s, 0.0, 1.0)) for s in sims]

semantic_matcher = SemanticMatcher()
