import re
from typing import List, Dict, Any, Tuple, Optional

# Controlled vocabulary of technical skills with categories and known aliases
CONTROLLED_SKILL_VOCABULARY: Dict[str, Dict[str, Any]] = {
    # Programming Languages
    "Python": {
        "category": "Programming Languages",
        "aliases": ["python3", "python 3", "py"],
        "regex": r"\b(python|python3|py)\b"
    },
    "JavaScript": {
        "category": "Programming Languages",
        "aliases": ["js", "es6", "ecmascript"],
        "regex": r"\b(javascript|js|es6|ecmascript)\b"
    },
    "TypeScript": {
        "category": "Programming Languages",
        "aliases": ["ts"],
        "regex": r"\b(typescript|ts)\b"
    },
    "Java": {
        "category": "Programming Languages",
        "aliases": ["java core", "core java"],
        "regex": r"\bjava\b(?!script)"
    },
    "C++": {
        "category": "Programming Languages",
        "aliases": ["cpp", "c plus plus"],
        "regex": r"(?:c\+\+|cpp|c plus plus)"
    },
    "C#": {
        "category": "Programming Languages",
        "aliases": ["c sharp", "csharp"],
        "regex": r"(?:c\#|csharp|c sharp)"
    },
    "Go": {
        "category": "Programming Languages",
        "aliases": ["golang"],
        "regex": r"\b(golang|go language)\b"
    },
    "Rust": {
        "category": "Programming Languages",
        "aliases": ["rust-lang"],
        "regex": r"\brust\b"
    },
    "SQL": {
        "category": "Programming Languages",
        "aliases": ["structured query language"],
        "regex": r"\bsql\b"
    },
    "R": {
        "category": "Programming Languages",
        "aliases": ["r language", "r-project"],
        "regex": r"\b(r language|r programming|r-project)\b"
    },
    "HTML5": {
        "category": "Frontend Development",
        "aliases": ["html"],
        "regex": r"\b(html|html5)\b"
    },
    "CSS3": {
        "category": "Frontend Development",
        "aliases": ["css", "styling"],
        "regex": r"\b(css|css3)\b"
    },
    
    # Machine Learning & AI
    "Machine Learning": {
        "category": "Machine Learning & AI",
        "aliases": ["ml", "statistical learning"],
        "regex": r"\b(machine learning|statistical learning)\b|\bml\b(?=\s*(?:model|algorithm|pipeline|engineer|project))"
    },
    "Deep Learning": {
        "category": "Machine Learning & AI",
        "aliases": ["neural networks", "dl"],
        "regex": r"\b(deep learning|neural networks|dl)\b"
    },
    "PyTorch": {
        "category": "Machine Learning & AI",
        "aliases": ["torch"],
        "regex": r"\b(pytorch|torch)\b"
    },
    "TensorFlow": {
        "category": "Machine Learning & AI",
        "aliases": ["tf", "keras"],
        "regex": r"\b(tensorflow|keras|tf)\b"
    },
    "scikit-learn": {
        "category": "Machine Learning & AI",
        "aliases": ["sklearn", "scikit learn"],
        "regex": r"\b(scikit-learn|sklearn|scikit learn)\b"
    },
    "Natural Language Processing": {
        "category": "Machine Learning & AI",
        "aliases": ["nlp", "text processing"],
        "regex": r"\b(natural language processing|nlp|llm|large language models)\b"
    },
    "Computer Vision": {
        "category": "Machine Learning & AI",
        "aliases": ["cv", "opencv"],
        "regex": r"\b(computer vision|opencv)\b"
    },
    "Pandas": {
        "category": "Data Science",
        "aliases": ["pandas dataframe"],
        "regex": r"\bpandas\b"
    },
    "NumPy": {
        "category": "Data Science",
        "aliases": ["numpy array"],
        "regex": r"\bnumpy\b"
    },
    "Data Analysis": {
        "category": "Data Science",
        "aliases": ["exploratory data analysis", "eda"],
        "regex": r"\b(data analysis|exploratory data analysis|eda)\b"
    },
    "Data Visualization": {
        "category": "Data Science",
        "aliases": ["matplotlib", "seaborn", "tableau", "power bi"],
        "regex": r"\b(data visualization|matplotlib|seaborn|tableau|power bi|powerbi)\b"
    },
    "Statistics": {
        "category": "Data Science",
        "aliases": ["probability", "hypothesis testing"],
        "regex": r"\b(statistics|statistical analysis|probability & statistics|inferential statistics)\b"
    },

    # Backend & Systems
    "FastAPI": {
        "category": "Backend Development",
        "aliases": ["fast api"],
        "regex": r"\b(fastapi|fast api)\b"
    },
    "Flask": {
        "category": "Backend Development",
        "aliases": ["flask framework"],
        "regex": r"\bflask\b"
    },
    "Django": {
        "category": "Backend Development",
        "aliases": ["django rest framework", "drf"],
        "regex": r"\b(django|drf)\b"
    },
    "Node.js": {
        "category": "Backend Development",
        "aliases": ["nodejs", "node"],
        "regex": r"\b(node\.js|nodejs|node js)\b"
    },
    "Express.js": {
        "category": "Backend Development",
        "aliases": ["express", "expressjs"],
        "regex": r"\b(express\.js|expressjs|express)\b"
    },
    "RESTful APIs": {
        "category": "Backend Development",
        "aliases": ["rest api", "rest apis", "restful api"],
        "regex": r"\b(restful apis|rest api|rest apis|restful api|api design)\b"
    },
    "GraphQL": {
        "category": "Backend Development",
        "aliases": ["apollo graphql"],
        "regex": r"\bgraphql\b"
    },

    # Frontend Frameworks
    "React": {
        "category": "Frontend Development",
        "aliases": ["reactjs", "react.js"],
        "regex": r"\b(react|reactjs|react\.js)\b"
    },
    "Next.js": {
        "category": "Frontend Development",
        "aliases": ["nextjs"],
        "regex": r"\b(next\.js|nextjs)\b"
    },
    "Vue.js": {
        "category": "Frontend Development",
        "aliases": ["vue", "vuejs"],
        "regex": r"\b(vue\.js|vuejs|vue)\b"
    },
    "Tailwind CSS": {
        "category": "Frontend Development",
        "aliases": ["tailwind", "tailwindcss"],
        "regex": r"\b(tailwind css|tailwindcss|tailwind)\b"
    },
    "Redux": {
        "category": "Frontend Development",
        "aliases": ["redux toolkit", "rtk"],
        "regex": r"\b(redux|redux toolkit|rtk)\b"
    },

    # Databases
    "PostgreSQL": {
        "category": "Databases",
        "aliases": ["postgres", "postgresql", "psql"],
        "regex": r"\b(postgresql|postgres|psql)\b"
    },
    "MySQL": {
        "category": "Databases",
        "aliases": ["mariadb"],
        "regex": r"\b(mysql|mariadb)\b"
    },
    "MongoDB": {
        "category": "Databases",
        "aliases": ["mongo", "nosql"],
        "regex": r"\b(mongodb|mongo)\b"
    },
    "Redis": {
        "category": "Databases",
        "aliases": ["redis cache"],
        "regex": r"\bredis\b"
    },
    "Database Design": {
        "category": "Databases",
        "aliases": ["data modeling", "schema design", "normalization"],
        "regex": r"\b(database design|data modeling|schema design|relational database)\b"
    },

    # Cloud & DevOps
    "Docker": {
        "category": "Cloud & DevOps",
        "aliases": ["containerization", "containers"],
        "regex": r"\b(docker|containerization|containers)\b"
    },
    "Kubernetes": {
        "category": "Cloud & DevOps",
        "aliases": ["k8s"],
        "regex": r"\b(kubernetes|k8s)\b"
    },
    "AWS": {
        "category": "Cloud & DevOps",
        "aliases": ["amazon web services", "ec2", "s3", "lambda"],
        "regex": r"\b(aws|amazon web services|ec2|s3|aws lambda)\b"
    },
    "Google Cloud Platform": {
        "category": "Cloud & DevOps",
        "aliases": ["gcp", "google cloud"],
        "regex": r"\b(google cloud platform|gcp|google cloud)\b"
    },
    "CI/CD": {
        "category": "Cloud & DevOps",
        "aliases": ["github actions", "gitlab ci", "continuous integration", "jenkins"],
        "regex": r"\b(ci\/cd|ci-cd|continuous integration|github actions|jenkins)\b"
    },
    "Git": {
        "category": "Cloud & DevOps",
        "aliases": ["github", "gitlab", "version control"],
        "regex": r"\b(git|github|gitlab|version control)\b"
    },
    "Linux": {
        "category": "Cloud & DevOps",
        "aliases": ["bash", "unix", "shell scripting"],
        "regex": r"\b(linux|ubuntu|bash|shell scripting|unix)\b"
    },

    # Security & Architecture
    "Cybersecurity": {
        "category": "Cybersecurity",
        "aliases": ["information security", "infosec", "network security"],
        "regex": r"\b(cybersecurity|infosec|network security|information security)\b"
    },
    "Penetration Testing": {
        "category": "Cybersecurity",
        "aliases": ["ethical hacking", "pen testing", "vulnerability assessment"],
        "regex": r"\b(penetration testing|pen testing|ethical hacking|vulnerability assessment)\b"
    },
    "Cryptography": {
        "category": "Cybersecurity",
        "aliases": ["encryption", "tls", "ssl", "pki"],
        "regex": r"\b(cryptography|encryption|tls\/ssl|pki|public key)\b"
    },
    "System Design": {
        "category": "Architecture & Engineering",
        "aliases": ["software architecture", "scalability", "microservices"],
        "regex": r"\b(system design|software architecture|microservices|distributed systems)\b"
    },
    "Data Structures & Algorithms": {
        "category": "Foundations",
        "aliases": ["dsa", "algorithms", "problem solving"],
        "regex": r"\b(data structures|algorithms|dsa|dynamic programming)\b"
    },
    "Object-Oriented Programming": {
        "category": "Foundations",
        "aliases": ["oop", "oops", "object oriented design"],
        "regex": r"\b(oop|oops|object-oriented programming|object oriented design)\b"
    }
}

class SkillExtractor:
    @staticmethod
    def extract_skills_from_text(text: str) -> List[Dict[str, Any]]:
        """
        Extracts verified skills from resume text using controlled vocabulary,
        alias mappings, and regex boundaries.
        Returns a list of dicts with skill_name, normalized_name, category, confidence, and snippet context.
        """
        extracted = []
        seen_canonical = set()
        lowered_text = text.lower()

        for canonical_name, data in CONTROLLED_SKILL_VOCABULARY.items():
            pattern = re.compile(data["regex"], re.IGNORECASE)
            match = pattern.search(lowered_text)

            if match:
                span_start, span_end = match.span()
                matched_str = text[span_start:span_end]

                # Determine context snippet (up to 40 chars before and after)
                start_idx = max(0, span_start - 35)
                end_idx = min(len(text), span_end + 35)
                context_snippet = text[start_idx:end_idx].replace("\n", " ").strip()
                if start_idx > 0:
                    context_snippet = "..." + context_snippet
                if end_idx < len(text):
                    context_snippet = context_snippet + "..."

                # Calibrated confidence scoring:
                # 1.0 for exact canonical match
                # 0.95 for direct known alias match
                # 0.85 for partial/contextual match
                if matched_str.strip().lower() == canonical_name.lower():
                    confidence = 1.0
                elif any(matched_str.strip().lower() == alias.lower() for alias in data["aliases"]):
                    confidence = 0.95
                else:
                    confidence = 0.88

                extracted.append({
                    "skill_name": canonical_name,
                    "normalized_name": canonical_name.lower(),
                    "category": data["category"],
                    "confidence": confidence,
                    "evidence_context": context_snippet
                })
                seen_canonical.add(canonical_name)

        return extracted

    @staticmethod
    def normalize_skill_name(raw_name: str) -> Tuple[str, str]:
        """
        Normalizes a skill name using alias dictionary and returns (canonical_name, category).
        If not in dictionary, returns (clean_title_case, 'General Skills').
        """
        cleaned = raw_name.strip()
        lowered = cleaned.lower()

        for canonical_name, data in CONTROLLED_SKILL_VOCABULARY.items():
            if canonical_name.lower() == lowered:
                return canonical_name, data["category"]
            for alias in data["aliases"]:
                if alias.lower() == lowered:
                    return canonical_name, data["category"]

        return cleaned.title(), "General Skills"
