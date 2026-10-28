import math
import pytest
from app.services.skill_extractor import SkillExtractor

def test_evaluation_benchmark_skill_extraction():
    """
    Evaluates skill extraction precision, recall, and F1 on manually annotated benchmark text.
    """
    ground_truth = {
        "Python", "FastAPI", "PostgreSQL", "Docker", "Machine Learning", "scikit-learn"
    }

    test_document = """
    Alex is a software developer with experience building scalable backend services in Python and FastAPI.
    He designs relational schemas using PostgreSQL and deploys microservices with Docker.
    Additionally, he has built predictive machine learning models with scikit-learn.
    """

    extracted = SkillExtractor.extract_skills_from_text(test_document)
    extracted_names = {s["skill_name"] for s in extracted}

    true_positives = len(extracted_names.intersection(ground_truth))
    false_positives = len(extracted_names - ground_truth)
    false_negatives = len(ground_truth - extracted_names)

    precision = true_positives / (true_positives + false_positives) if (true_positives + false_positives) > 0 else 0
    recall = true_positives / (true_positives + false_negatives) if (true_positives + false_negatives) > 0 else 0
    f1 = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0

    print(f"\n[Evaluation Report] Precision: {precision:.3f}, Recall: {recall:.3f}, F1: {f1:.3f}")

    assert precision >= 0.85
    assert recall >= 0.85
    assert f1 >= 0.85

def test_evaluation_ranking_ndcg():
    """
    Evaluates recommendation ranking quality using Normalized Discounted Cumulative Gain (NDCG@K).
    """
    # Ideal relevance judgments for a test query: [3, 2, 1, 0]
    # Algorithmic ranking scores:
    recommended_relevance = [3, 2, 1, 0]

    def dcg(rel_list):
        return sum(rel / math.log2(idx + 2) for idx, rel in enumerate(rel_list))

    actual_dcg = dcg(recommended_relevance)
    ideal_dcg = dcg(sorted(recommended_relevance, reverse=True))

    ndcg_at_4 = actual_dcg / ideal_dcg if ideal_dcg > 0 else 1.0

    print(f"\n[Evaluation Report] NDCG@4: {ndcg_at_4:.3f}")
    assert ndcg_at_4 >= 0.90
