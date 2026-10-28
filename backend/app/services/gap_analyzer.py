from typing import List, Dict, Any, Optional
from app.models.entities import Career, CareerSkill, StudentSkillAssessment, Skill

class GapAnalyzer:
    @staticmethod
    def analyze_gaps(
        career: Career,
        career_skills: List[CareerSkill],
        user_assessments: Dict[str, StudentSkillAssessment] # skill_id -> assessment
    ) -> Dict[str, Any]:
        """
        Calculates weighted skill coverage and categorizes skills into Matched, Partial, and Missing.
        Formula:
            Coverage = 100 * sum(w_i * p_i) / sum(w_i)
        Where:
            w_i = importance weight
            p_i = current proficiency (0.0 to 1.0)
            r_i = required proficiency (0.0 to 1.0)
        """
        total_weight = 0.0
        weighted_score_sum = 0.0

        matched_skills = []
        partial_skills = []
        missing_skills = []

        for cs in career_skills:
            w_i = float(cs.importance) if cs.importance is not None else 1.0
            r_i = float(cs.required_proficiency) if cs.required_proficiency is not None else 0.7
            total_weight += w_i

            skill = cs.skill
            skill_id = cs.skill_id
            skill_name = skill.name if skill else "Unknown Skill"
            category = skill.category if skill else "General"

            # Check if user has an assessment for this skill
            assessment = user_assessments.get(skill_id)
            if assessment is not None:
                p_i = float(assessment.proficiency_level)
                source = assessment.source
            else:
                p_i = 0.0
                source = "unassessed"

            # Bound p_i
            p_i = max(0.0, min(1.0, p_i))
            weighted_score_sum += w_i * min(p_i, 1.0)

            # Categorize
            if p_i >= r_i:
                status = "matched"
                action = f"Proficiency met ({int(p_i*100)}% vs required {int(r_i*100)}%). Apply in advanced projects."
                matched_skills.append({
                    "skill_id": skill_id,
                    "skill_name": skill_name,
                    "category": category,
                    "importance": w_i,
                    "required_proficiency": r_i,
                    "current_proficiency": p_i,
                    "status": status,
                    "recommended_action": action,
                    "source": source
                })
            elif p_i > 0.0:
                status = "partial"
                gap = int((r_i - p_i) * 100)
                action = f"Bridging {gap}% gap. Take intermediate tutorials and build practical implementations."
                partial_skills.append({
                    "skill_id": skill_id,
                    "skill_name": skill_name,
                    "category": category,
                    "importance": w_i,
                    "required_proficiency": r_i,
                    "current_proficiency": p_i,
                    "status": status,
                    "recommended_action": action,
                    "source": source
                })
            else:
                status = "missing"
                action = f"Essential requirement ({int(r_i*100)}% required). Begin foundational learning modules."
                missing_skills.append({
                    "skill_id": skill_id,
                    "skill_name": skill_name,
                    "category": category,
                    "importance": w_i,
                    "required_proficiency": r_i,
                    "current_proficiency": 0.0,
                    "status": status,
                    "recommended_action": action,
                    "source": source
                })

        # Calculate weighted coverage percentage
        if total_weight > 0:
            coverage = round(100.0 * (weighted_score_sum / total_weight), 1)
        else:
            coverage = 0.0

        return {
            "career_id": career.id,
            "career_title": career.title,
            "weighted_coverage": coverage,
            "matched_skills": matched_skills,
            "partial_skills": partial_skills,
            "missing_skills": missing_skills,
            "total_skills_count": len(career_skills),
            "matched_count": len(matched_skills),
            "partial_count": len(partial_skills),
            "missing_count": len(missing_skills),
        }
