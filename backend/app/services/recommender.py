from typing import List, Dict, Any, Optional
from app.models.entities import LearningResource, Project, Career, StudentProfile
from app.services.semantic_matcher import semantic_matcher

class HybridRecommender:
    def __init__(
        self,
        weight_gap: float = 0.45,
        weight_semantic: float = 0.30,
        weight_prereq: float = 0.15,
        weight_interest: float = 0.10
    ):
        self.w_g = weight_gap
        self.w_s = weight_semantic
        self.w_c = weight_prereq
        self.w_i = weight_interest

    def rank_resources(
        self,
        resources: List[LearningResource],
        career: Optional[Career],
        missing_skill_names: List[str],
        partial_skill_names: List[str],
        user_skills_map: Dict[str, float], # normalized_skill_name -> proficiency
        student_interests: List[str]
    ) -> List[Dict[str, Any]]:
        """
        Ranks learning resources using the hybrid score:
        R = 0.45 * G + 0.30 * S + 0.15 * C + 0.10 * I
        """
        ranked_results = []
        target_context = f"{career.title}: {career.description}" if career else "Software Engineering and Data Science"
        needed_skills_set = set([s.lower() for s in missing_skill_names + partial_skill_names])
        interests_text = " ".join(student_interests).lower() if student_interests else ""

        for res in resources:
            # 1. Gap Coverage (G)
            res_skill_names = [rs.skill.name.lower() for rs in res.skills if rs.skill]
            if not res_skill_names and hasattr(res, 'description'):
                # fallback: extract from description
                res_skill_names = [s.lower() for s in needed_skills_set if s.lower() in res.description.lower()]

            if needed_skills_set and res_skill_names:
                overlap = [s for s in res_skill_names if s in needed_skills_set]
                g_score = min(1.0, len(overlap) / max(1, min(len(needed_skills_set), 4)))
            else:
                g_score = 0.1

            # 2. Semantic Similarity (S)
            res_text = f"{res.title}. {res.description}"
            s_score = semantic_matcher.compute_similarity(target_context, res_text)

            # 3. Prerequisite Readiness (C)
            prereqs = res.prerequisites or []
            if not prereqs:
                c_score = 1.0
            else:
                met = sum(1 for p in prereqs if user_skills_map.get(p.lower(), 0.0) >= 0.4)
                c_score = met / len(prereqs)

            # 4. Interest Alignment (I)
            if interests_text and res_text:
                i_score = semantic_matcher.compute_similarity(interests_text, res_text)
            else:
                i_score = 0.5

            # Hybrid score
            r_score = (self.w_g * g_score) + (self.w_s * s_score) + (self.w_c * c_score) + (self.w_i * i_score)
            r_score = round(float(min(1.0, max(0.0, r_score))), 3)

            # Grounded explanation
            skills_addressed = [rs.skill.name for rs in res.skills if rs.skill and rs.skill.name.lower() in needed_skills_set]
            if skills_addressed:
                skills_str = ", ".join(skills_addressed[:3])
                why = f"Directly addresses your skill gap in {skills_str} for {career.title if career else 'your target role'}."
            elif s_score > 0.5:
                why = f"Strongly aligns with domain principles in {career.title if career else 'target technology'}."
            else:
                why = f"Builds high-value core proficiency in {res.difficulty.lower()} level practices."

            if c_score < 1.0 and prereqs:
                why += f" Note: Familiarity with {', '.join(prereqs)} is recommended."

            ranked_results.append({
                "resource": res,
                "hybrid_score": r_score,
                "score_breakdown": {
                    "gap_coverage": round(g_score, 2),
                    "semantic_similarity": round(s_score, 2),
                    "prerequisite_readiness": round(c_score, 2),
                    "interest_alignment": round(i_score, 2),
                    "hybrid_score": r_score,
                },
                "skills_covered": [rs.skill.name for rs in res.skills if rs.skill],
                "why_recommended": why
            })

        # Sort descending by hybrid score
        ranked_results.sort(key=lambda x: x["hybrid_score"], reverse=True)
        return ranked_results

    def rank_projects(
        self,
        projects: List[Project],
        career: Optional[Career],
        missing_skill_names: List[str],
        partial_skill_names: List[str],
        user_skills_map: Dict[str, float],
        student_interests: List[str]
    ) -> List[Dict[str, Any]]:
        """
        Ranks portfolio projects based on skill gaps, prerequisite feasibility, and career relevance.
        """
        ranked_projects = []
        target_context = f"{career.title}: {career.description}" if career else "Software Engineering"
        needed_skills_set = set([s.lower() for s in missing_skill_names + partial_skill_names])
        interests_text = " ".join(student_interests).lower() if student_interests else ""

        for proj in projects:
            proj_skills = [ps.skill.name.lower() for ps in proj.skills if ps.skill]
            
            # Gap score
            if needed_skills_set and proj_skills:
                overlap = [s for s in proj_skills if s in needed_skills_set]
                g_score = min(1.0, len(overlap) / max(1, min(len(needed_skills_set), 3)))
            else:
                g_score = 0.2

            # Semantic score
            proj_text = f"{proj.title}. {proj.description}"
            s_score = semantic_matcher.compute_similarity(target_context, proj_text)

            # Prerequisite readiness
            prereqs = proj.prerequisites or []
            if not prereqs:
                c_score = 1.0
            else:
                met = sum(1 for p in prereqs if user_skills_map.get(p.lower(), 0.0) >= 0.3)
                c_score = met / len(prereqs)

            # Interest score
            if interests_text:
                i_score = semantic_matcher.compute_similarity(interests_text, proj_text)
            else:
                i_score = 0.5

            r_score = (self.w_g * g_score) + (self.w_s * s_score) + (self.w_c * c_score) + (self.w_i * i_score)
            r_score = round(float(min(1.0, max(0.0, r_score))), 3)

            improved_skills = [ps.skill.name for ps in proj.skills if ps.skill and ps.skill.name.lower() in needed_skills_set]
            if improved_skills:
                why = f"Hands-on portfolio project reinforcing {', '.join(improved_skills[:3])}."
            else:
                why = f"Comprehensive project demonstrating end-to-end competencies in {proj.difficulty} workflow."

            ranked_projects.append({
                "project": proj,
                "hybrid_score": r_score,
                "score_breakdown": {
                    "gap_coverage": round(g_score, 2),
                    "semantic_similarity": round(s_score, 2),
                    "prerequisite_readiness": round(c_score, 2),
                    "interest_alignment": round(i_score, 2),
                    "hybrid_score": r_score,
                },
                "skills_covered": [ps.skill.name for ps in proj.skills if ps.skill],
                "why_recommended": why
            })

        ranked_projects.sort(key=lambda x: x["hybrid_score"], reverse=True)
        return ranked_projects

recommender_service = HybridRecommender()
