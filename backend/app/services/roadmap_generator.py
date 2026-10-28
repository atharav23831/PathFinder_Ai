import math
from typing import List, Dict, Any, Optional
from app.models.entities import Career, CareerSkill, LearningResource, Project

# Prerequisite order mapping: lower weight must come before higher weight
PREREQUISITE_TIERS = {
    # Tier 1: Foundations
    "git": 1,
    "linux": 1,
    "python": 1,
    "javascript": 1,
    "html5": 1,
    "css3": 1,
    "sql": 1,
    "data structures & algorithms": 1,
    "object-oriented programming": 1,
    "statistics": 1,

    # Tier 2: Intermediate Core
    "numpy": 2,
    "pandas": 2,
    "data analysis": 2,
    "data visualization": 2,
    "typescript": 2,
    "database design": 2,
    "postgresql": 2,
    "mysql": 2,
    "react": 2,
    "express.js": 2,
    "flask": 2,
    "tailwind css": 2,

    # Tier 3: Advanced Frameworks
    "fastapi": 3,
    "django": 3,
    "node.js": 3,
    "next.js": 3,
    "scikit-learn": 3,
    "machine learning": 3,
    "mongodb": 3,
    "redis": 3,
    "docker": 3,
    "restful apis": 3,
    "redux": 3,

    # Tier 4: Specialized / Production
    "deep learning": 4,
    "pytorch": 4,
    "tensorflow": 4,
    "natural language processing": 4,
    "computer vision": 4,
    "kubernetes": 4,
    "aws": 4,
    "google cloud platform": 4,
    "ci/cd": 4,
    "system design": 4,
    "cybersecurity": 4,
    "penetration testing": 4,
    "cryptography": 4,
}

class RoadmapGenerator:
    @staticmethod
    def generate_roadmap(
        career: Career,
        gap_items: List[Dict[str, Any]], # missing + partial skills
        resources: List[LearningResource],
        projects: List[Project],
        hours_per_week: int = 10,
        target_duration_weeks: int = 8
    ) -> List[Dict[str, Any]]:
        """
        Generates a prerequisite-aware, time-budgeted weekly learning roadmap.
        """
        hours_per_week = max(4, min(40, hours_per_week))
        target_duration_weeks = max(4, min(16, target_duration_weeks))

        # Sort skills by prerequisite tier first, then by importance
        def get_tier(item):
            name = item["skill_name"].lower()
            return PREREQUISITE_TIERS.get(name, 3)

        sorted_skills = sorted(
            gap_items,
            key=lambda x: (get_tier(x), -x.get("importance", 1.0))
        )

        if not sorted_skills:
            # Student already has high coverage! Create an advanced specialization roadmap
            return [
                {
                    "week_number": 1,
                    "title": f"Core Mastery & Architecture in {career.title}",
                    "description": "Deepen production architecture and enterprise scalability patterns.",
                    "skills_covered": ["System Design", "Cloud Architecture"],
                    "resources": [
                        {"title": "System Design Primer", "url": "https://github.com/donnemartin/system-design-primer", "resource_type": "Article", "duration_hours": 4.0}
                    ],
                    "practice_tasks": ["Benchmark system throughput", "Implement distributed caching strategy"],
                    "project_milestone": "Architect a fault-tolerant microservice deployment."
                }
            ]

        # Allocate skills across target weeks
        num_skills = len(sorted_skills)
        weeks_count = max(4, min(target_duration_weeks, max(4, math.ceil(num_skills / 2))))
        skills_per_week = max(1, math.ceil(num_skills / weeks_count))

        milestones = []
        skill_idx = 0

        for week in range(1, weeks_count + 1):
            week_skills = []
            while skill_idx < num_skills and (len(week_skills) < skills_per_week or (week == weeks_count and skill_idx < num_skills)):
                week_skills.append(sorted_skills[skill_idx])
                skill_idx += 1

            if not week_skills:
                break

            skill_names = [s["skill_name"] for s in week_skills]
            week_skills_lower = [s.lower() for s in skill_names]

            # Find matching resources
            week_resources = []
            for res in resources:
                covers = any(rs.skill.name.lower() in week_skills_lower for rs in res.skills if rs.skill)
                if covers:
                    week_resources.append({
                        "title": res.title,
                        "url": res.url,
                        "resource_type": res.resource_type,
                        "duration_hours": res.duration_hours or 3.0
                    })
                if len(week_resources) >= 2:
                    break

            if not week_resources:
                week_resources = [
                    {
                        "title": f"Mastering {skill_names[0]} Fundamentals",
                        "url": "https://developer.mozilla.org" if "HTML" in skill_names[0] or "CSS" in skill_names[0] else "https://docs.python.org",
                        "resource_type": "Documentation",
                        "duration_hours": 3.0
                    }
                ]

            # Generate practical tasks
            practice_tasks = [
                f"Complete hands-on coding exercises focused on {s} core principles." for s in skill_names
            ]
            practice_tasks.append(f"Write unit tests and verify edge cases for this week's code deliverables.")

            # Assign matching project milestone
            matching_proj = None
            for p in projects:
                if any(ps.skill.name.lower() in week_skills_lower for ps in p.skills if ps.skill):
                    matching_proj = p.title
                    break
            
            project_milestone = matching_proj or f"Build an applied mini-module demonstrating {skill_names[0]}."

            milestone_title = f"Week {week}: { ' & '.join(skill_names[:2]) } Foundations" if week <= 2 else f"Week {week}: Implementing { ' & '.join(skill_names[:2]) }"

            milestones.append({
                "week_number": week,
                "title": milestone_title,
                "description": f"Targeting {', '.join(skill_names)} to advance your readiness for {career.title}.",
                "skills_covered": skill_names,
                "resources": week_resources,
                "practice_tasks": practice_tasks,
                "project_milestone": project_milestone
            })

        return milestones

roadmap_generator = RoadmapGenerator()
