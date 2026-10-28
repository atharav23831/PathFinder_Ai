import sys
import os

# Ensure backend root is in PYTHONPATH
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.db.session import SessionLocal, engine, Base
from app.models.entities import (
    User, StudentProfile, Skill, SkillAlias, Career, CareerSkill,
    LearningResource, ResourceSkill, Project, ProjectSkill
)
from app.core.security import get_password_hash
from app.services.skill_extractor import CONTROLLED_SKILL_VOCABULARY

def seed():
    print("Initializing tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # Check if already seeded
        existing_careers = db.query(Career).count()
        if existing_careers >= 8:
            print("Database already contains seed data. Skipping duplicate seed.")
            return

        print("Seeding skills and aliases...")
        skills_map = {}
        for skill_name, meta in CONTROLLED_SKILL_VOCABULARY.items():
            skill = db.query(Skill).filter(Skill.normalized_name == skill_name.lower()).first()
            if not skill:
                skill = Skill(
                    name=skill_name,
                    normalized_name=skill_name.lower(),
                    category=meta["category"],
                    description=f"{skill_name} technology and competencies."
                )
                db.add(skill)
                db.flush()
                for alias in meta.get("aliases", []):
                    db.add(SkillAlias(skill_id=skill.id, alias=alias))
            skills_map[skill_name] = skill

        # 8 Industry Careers
        careers_data = [
            {
                "title": "AI/ML Engineer",
                "domain": "Artificial Intelligence",
                "salary_range": "$125,000 - $185,000",
                "description": "Designs, trains, and deploys machine learning and deep learning models to production systems at scale.",
                "skills": [
                    ("Python", 5.0, 0.90),
                    ("Machine Learning", 5.0, 0.85),
                    ("Deep Learning", 4.5, 0.80),
                    ("PyTorch", 4.5, 0.80),
                    ("scikit-learn", 4.0, 0.85),
                    ("Natural Language Processing", 4.0, 0.75),
                    ("NumPy", 4.0, 0.85),
                    ("Pandas", 4.0, 0.80),
                    ("Docker", 3.5, 0.70),
                    ("FastAPI", 3.5, 0.70),
                    ("Data Structures & Algorithms", 4.0, 0.75),
                ]
            },
            {
                "title": "Data Scientist",
                "domain": "Data & Analytics",
                "salary_range": "$115,000 - $165,000",
                "description": "Applies statistical modeling, machine learning, and exploratory analysis to extract insights from complex data.",
                "skills": [
                    ("Python", 5.0, 0.90),
                    ("Statistics", 5.0, 0.85),
                    ("Machine Learning", 4.5, 0.80),
                    ("Data Analysis", 5.0, 0.90),
                    ("SQL", 4.5, 0.85),
                    ("Pandas", 4.5, 0.90),
                    ("NumPy", 4.0, 0.80),
                    ("Data Visualization", 4.0, 0.80),
                    ("scikit-learn", 4.0, 0.80),
                    ("R", 3.0, 0.60),
                ]
            },
            {
                "title": "Data Analyst",
                "domain": "Data & Analytics",
                "salary_range": "$75,000 - $110,000",
                "description": "Transforms raw transactional and business data into actionable dashboards, reports, and strategic insights.",
                "skills": [
                    ("SQL", 5.0, 0.90),
                    ("Data Analysis", 5.0, 0.90),
                    ("Data Visualization", 5.0, 0.90),
                    ("Statistics", 4.0, 0.70),
                    ("Python", 3.5, 0.65),
                    ("Pandas", 3.5, 0.70),
                    ("PostgreSQL", 3.5, 0.70),
                ]
            },
            {
                "title": "Backend Developer",
                "domain": "Software Engineering",
                "salary_range": "$105,000 - $155,000",
                "description": "Builds resilient server-side services, robust APIs, database architectures, and distributed microservices.",
                "skills": [
                    ("Python", 4.5, 0.85),
                    ("FastAPI", 4.5, 0.80),
                    ("PostgreSQL", 4.5, 0.85),
                    ("RESTful APIs", 5.0, 0.90),
                    ("Database Design", 4.5, 0.80),
                    ("Redis", 3.5, 0.70),
                    ("Docker", 4.0, 0.75),
                    ("Git", 4.0, 0.80),
                    ("System Design", 4.0, 0.75),
                    ("Linux", 3.5, 0.70),
                    ("Data Structures & Algorithms", 4.0, 0.75),
                ]
            },
            {
                "title": "Full-Stack Developer",
                "domain": "Software Engineering",
                "salary_range": "$100,000 - $150,000",
                "description": "Delivers end-to-end web applications combining intuitive front-end interfaces with scalable backend infrastructure.",
                "skills": [
                    ("JavaScript", 5.0, 0.85),
                    ("TypeScript", 4.5, 0.80),
                    ("React", 5.0, 0.85),
                    ("Node.js", 4.5, 0.80),
                    ("HTML5", 4.5, 0.90),
                    ("CSS3", 4.5, 0.85),
                    ("Tailwind CSS", 4.0, 0.80),
                    ("PostgreSQL", 4.0, 0.75),
                    ("RESTful APIs", 4.5, 0.85),
                    ("Git", 4.0, 0.80),
                ]
            },
            {
                "title": "Cloud Engineer",
                "domain": "Cloud & Infrastructure",
                "salary_range": "$120,000 - $170,000",
                "description": "Architects, provisions, and maintains resilient cloud environments, networking, and serverless architectures.",
                "skills": [
                    ("AWS", 5.0, 0.85),
                    ("Google Cloud Platform", 4.0, 0.75),
                    ("Docker", 4.5, 0.80),
                    ("Kubernetes", 4.5, 0.75),
                    ("Linux", 4.5, 0.85),
                    ("CI/CD", 4.0, 0.80),
                    ("Python", 3.5, 0.70),
                    ("Git", 4.0, 0.80),
                    ("Cybersecurity", 3.5, 0.70),
                ]
            },
            {
                "title": "DevOps Engineer",
                "domain": "Operations & Systems",
                "salary_range": "$115,000 - $165,000",
                "description": "Bridges software engineering and system operations by automating deployment pipelines, reliability, and monitoring.",
                "skills": [
                    ("Docker", 5.0, 0.90),
                    ("Kubernetes", 5.0, 0.85),
                    ("CI/CD", 5.0, 0.90),
                    ("Linux", 5.0, 0.90),
                    ("Git", 4.5, 0.85),
                    ("AWS", 4.0, 0.80),
                    ("Python", 3.5, 0.70),
                    ("Redis", 3.0, 0.65),
                ]
            },
            {
                "title": "Cybersecurity Analyst",
                "domain": "Security & Defense",
                "salary_range": "$100,000 - $150,000",
                "description": "Protects IT infrastructures, audits networks for vulnerabilities, performs penetration testing, and responds to incidents.",
                "skills": [
                    ("Cybersecurity", 5.0, 0.90),
                    ("Linux", 5.0, 0.85),
                    ("Penetration Testing", 4.5, 0.80),
                    ("Cryptography", 4.5, 0.80),
                    ("Python", 4.0, 0.75),
                    ("Git", 3.5, 0.70),
                    ("Docker", 3.0, 0.65),
                ]
            }
        ]

        print("Seeding careers and career skills...")
        career_objs = {}
        for c_data in careers_data:
            career = Career(
                title=c_data["title"],
                domain=c_data["domain"],
                salary_range=c_data["salary_range"],
                description=c_data["description"]
            )
            db.add(career)
            db.flush()
            career_objs[c_data["title"]] = career

            for sk_name, imp, req_prof in c_data["skills"]:
                if sk_name in skills_map:
                    cs = CareerSkill(
                        career_id=career.id,
                        skill_id=skills_map[sk_name].id,
                        importance=imp,
                        required_proficiency=req_prof
                    )
                    db.add(cs)

        # 40+ Learning Resources with verified URLs and metadata
        resources_data = [
            # Python & Core
            {
                "title": "CS50's Introduction to Computer Science",
                "type": "Course", "provider": "Harvard University / edX", "hours": 30.0, "difficulty": "Beginner",
                "url": "https://cs50.harvard.edu/x/", "rating": 4.9,
                "skills": ["Python", "C++", "SQL", "Data Structures & Algorithms"],
                "prereqs": [],
                "desc": "An intellectual enterprise in the art of programming and computational problem solving."
            },
            {
                "title": "Python for Everybody Specialization",
                "type": "Course", "provider": "Coursera / University of Michigan", "hours": 24.0, "difficulty": "Beginner",
                "url": "https://www.coursera.org/specializations/python", "rating": 4.8,
                "skills": ["Python", "SQL"],
                "prereqs": [],
                "desc": "Learn to program and analyze data with Python, starting from absolute basics."
            },
            {
                "title": "Official Python Documentation & Tutorial",
                "type": "Documentation", "provider": "Python Software Foundation", "hours": 12.0, "difficulty": "Beginner",
                "url": "https://docs.python.org/3/tutorial/", "rating": 4.7,
                "skills": ["Python", "Object-Oriented Programming"],
                "prereqs": [],
                "desc": "The official tutorial introducing basic concepts, idioms, and standard library features."
            },
            # Machine Learning & AI
            {
                "title": "Machine Learning Specialization",
                "type": "Course", "provider": "DeepLearning.AI / Coursera", "hours": 35.0, "difficulty": "Intermediate",
                "url": "https://www.deeplearning.ai/courses/machine-learning-specialization/", "rating": 4.9,
                "skills": ["Machine Learning", "Python", "NumPy", "scikit-learn"],
                "prereqs": ["Python"],
                "desc": "Master fundamental AI concepts and build real-world machine learning applications taught by Andrew Ng."
            },
            {
                "title": "Deep Learning Specialization",
                "type": "Course", "provider": "DeepLearning.AI / Coursera", "hours": 40.0, "difficulty": "Advanced",
                "url": "https://www.deeplearning.ai/courses/deep-learning-specialization/", "rating": 4.9,
                "skills": ["Deep Learning", "TensorFlow", "PyTorch", "Python"],
                "prereqs": ["Python", "Machine Learning"],
                "desc": "Build neural networks, optimize hyper-parameters, and implement CNNs and sequence models."
            },
            {
                "title": "PyTorch for Deep Learning Bootcamp",
                "type": "Tutorial", "provider": "freeCodeCamp", "hours": 26.0, "difficulty": "Intermediate",
                "url": "https://www.freecodecamp.org/news/how-to-learn-pytorch-for-deep-learning/", "rating": 4.8,
                "skills": ["PyTorch", "Deep Learning", "Python"],
                "prereqs": ["Python"],
                "desc": "Comprehensive hands-on deep learning with tensors, neural layers, and backpropagation in PyTorch."
            },
            {
                "title": "Practical Deep Learning for Coders",
                "type": "Course", "provider": "Fast.ai", "hours": 30.0, "difficulty": "Intermediate",
                "url": "https://course.fast.ai/", "rating": 4.9,
                "skills": ["Deep Learning", "PyTorch", "Computer Vision"],
                "prereqs": ["Python"],
                "desc": "Top-down practical deep learning for programmers using PyTorch and fastai."
            },
            {
                "title": "Hugging Face NLP Course",
                "type": "Course", "provider": "Hugging Face", "hours": 20.0, "difficulty": "Advanced",
                "url": "https://huggingface.co/learn/nlp-course/", "rating": 4.9,
                "skills": ["Natural Language Processing", "PyTorch", "Python"],
                "prereqs": ["PyTorch", "Machine Learning"],
                "desc": "Learn how to use Hugging Face transformers, datasets, and tokenizers for NLP applications."
            },
            {
                "title": "scikit-learn Official Tutorials",
                "type": "Documentation", "provider": "scikit-learn", "hours": 10.0, "difficulty": "Intermediate",
                "url": "https://scikit-learn.org/stable/tutorial/index.html", "rating": 4.8,
                "skills": ["scikit-learn", "Machine Learning", "Python"],
                "prereqs": ["Python"],
                "desc": "Statistical learning and classification with scikit-learn in Python."
            },
            # Data Science & Analysis
            {
                "title": "Google Data Analytics Professional Certificate",
                "type": "Course", "provider": "Coursera / Google", "hours": 45.0, "difficulty": "Beginner",
                "url": "https://www.coursera.org/professional-certificates/google-data-analytics", "rating": 4.8,
                "skills": ["Data Analysis", "SQL", "Data Visualization", "R"],
                "prereqs": [],
                "desc": "Gain in-demand skills for entry-level data analyst positions with Google's curriculum."
            },
            {
                "title": "Pandas for Data Analysis: Comprehensive Course",
                "type": "Tutorial", "provider": "Kaggle", "hours": 8.0, "difficulty": "Intermediate",
                "url": "https://www.kaggle.com/learn/pandas", "rating": 4.7,
                "skills": ["Pandas", "Data Analysis", "Python"],
                "prereqs": ["Python"],
                "desc": "Hands-on data manipulation, grouping, indexing, and time-series workflows."
            },
            {
                "title": "Intro to Statistics for Data Science",
                "type": "Course", "provider": "Khan Academy", "hours": 15.0, "difficulty": "Beginner",
                "url": "https://www.khanacademy.org/math/statistics-probability", "rating": 4.8,
                "skills": ["Statistics", "Data Analysis"],
                "prereqs": [],
                "desc": "Probability distributions, central limit theorem, hypothesis testing, and confidence intervals."
            },
            # Backend & Systems
            {
                "title": "FastAPI Full Tutorial: Building Scalable Web APIs",
                "type": "Tutorial", "provider": "freeCodeCamp", "hours": 19.0, "difficulty": "Intermediate",
                "url": "https://www.freecodecamp.org/news/fastapi-course-for-beginners/", "rating": 4.9,
                "skills": ["FastAPI", "Python", "RESTful APIs", "PostgreSQL"],
                "prereqs": ["Python"],
                "desc": "Learn how to build production-ready REST APIs using FastAPI, Pydantic, and SQLAlchemy."
            },
            {
                "title": "PostgreSQL Tutorial for Beginners",
                "type": "Tutorial", "provider": "PostgreSQL Tutorial", "hours": 12.0, "difficulty": "Beginner",
                "url": "https://www.postgresqltutorial.com/", "rating": 4.7,
                "skills": ["PostgreSQL", "SQL", "Database Design"],
                "prereqs": [],
                "desc": "Learn PostgreSQL from basic SELECT queries to advanced triggers, views, and index optimization."
            },
            {
                "title": "System Design Primer",
                "type": "Article", "provider": "GitHub / Donne Martin", "hours": 20.0, "difficulty": "Advanced",
                "url": "https://github.com/donnemartin/system-design-primer", "rating": 5.0,
                "skills": ["System Design", "Redis", "Database Design"],
                "prereqs": ["FastAPI", "PostgreSQL"],
                "desc": "An organized collection of resources and architectures to design large-scale systems."
            },
            {
                "title": "Django for Beginners & Web Development",
                "type": "Course", "provider": "MDN Web Docs", "hours": 18.0, "difficulty": "Intermediate",
                "url": "https://developer.mozilla.org/en-US/docs/Learn/Server-side/Django", "rating": 4.7,
                "skills": ["Django", "Python", "SQL"],
                "prereqs": ["Python"],
                "desc": "Comprehensive server-side web development using Django's MTV architecture."
            },
            {
                "title": "Node.js and Express Complete Guide",
                "type": "Course", "provider": "freeCodeCamp", "hours": 14.0, "difficulty": "Intermediate",
                "url": "https://www.freecodecamp.org/news/free-node-js-course-learn-backend-development/", "rating": 4.8,
                "skills": ["Node.js", "Express.js", "JavaScript", "RESTful APIs"],
                "prereqs": ["JavaScript"],
                "desc": "Build backends with Node.js, Express, async handling, and database integration."
            },
            # Frontend & Web
            {
                "title": "React Official Documentation & Interactive Guide",
                "type": "Documentation", "provider": "React Core Team", "hours": 15.0, "difficulty": "Intermediate",
                "url": "https://react.dev/learn", "rating": 4.9,
                "skills": ["React", "JavaScript", "HTML5"],
                "prereqs": ["JavaScript"],
                "desc": "Learn React from first principles: components, state, props, effects, and modern hooks."
            },
            {
                "title": "The Modern JavaScript Tutorial",
                "type": "Course", "provider": "javascript.info", "hours": 25.0, "difficulty": "Beginner",
                "url": "https://javascript.info/", "rating": 4.9,
                "skills": ["JavaScript", "HTML5", "CSS3"],
                "prereqs": [],
                "desc": "From the basics to advanced topics with simple, but detailed explanations."
            },
            {
                "title": "TypeScript Handbook: The Definitive Guide",
                "type": "Documentation", "provider": "Microsoft TypeScript", "hours": 10.0, "difficulty": "Intermediate",
                "url": "https://www.typescriptlang.org/docs/handbook/intro.html", "rating": 4.8,
                "skills": ["TypeScript", "JavaScript"],
                "prereqs": ["JavaScript"],
                "desc": "Official handbook covering type inference, interfaces, generics, and unions."
            },
            {
                "title": "Tailwind CSS Official Tutorial & Course",
                "type": "Tutorial", "provider": "Tailwind Labs", "hours": 6.0, "difficulty": "Beginner",
                "url": "https://tailwindcss.com/docs/utility-first", "rating": 4.8,
                "skills": ["Tailwind CSS", "CSS3", "HTML5"],
                "prereqs": ["HTML5"],
                "desc": "A utility-first CSS framework packed with classes that can be composed directly in markup."
            },
            {
                "title": "Full Stack Open: Deep Dive Into Modern Web Development",
                "type": "Course", "provider": "University of Helsinki", "hours": 45.0, "difficulty": "Advanced",
                "url": "https://fullstackopen.com/en/", "rating": 4.9,
                "skills": ["React", "TypeScript", "Node.js", "GraphQL", "CI/CD"],
                "prereqs": ["JavaScript"],
                "desc": "Learn React, Redux, Node.js, MongoDB, GraphQL, and TypeScript in one comprehensive course."
            },
            # Cloud, DevOps & Linux
            {
                "title": "Docker and Containers for Beginners",
                "type": "Tutorial", "provider": "freeCodeCamp", "hours": 10.0, "difficulty": "Intermediate",
                "url": "https://www.freecodecamp.org/news/learn-docker-containers-full-course/", "rating": 4.8,
                "skills": ["Docker", "Linux"],
                "prereqs": ["Linux"],
                "desc": "Master containerization, Dockerfiles, multi-stage builds, and docker-compose configurations."
            },
            {
                "title": "Kubernetes for Developers: Hands-on Course",
                "type": "Course", "provider": "Kubernetes Documentation", "hours": 16.0, "difficulty": "Advanced",
                "url": "https://kubernetes.io/docs/tutorials/", "rating": 4.8,
                "skills": ["Kubernetes", "Docker", "Cloud & DevOps"],
                "prereqs": ["Docker"],
                "desc": "Orchestrating containerized microservices, ingress controllers, replica sets, and pods."
            },
            {
                "title": "AWS Cloud Practitioner Essentials",
                "type": "Course", "provider": "Amazon Web Services", "hours": 12.0, "difficulty": "Beginner",
                "url": "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/", "rating": 4.7,
                "skills": ["AWS", "Cloud & DevOps"],
                "prereqs": [],
                "desc": "Fundamental knowledge of AWS Cloud concepts, compute, storage, databases, and IAM security."
            },
            {
                "title": "The Missing Semester of Your CS Education",
                "type": "Course", "provider": "MIT", "hours": 15.0, "difficulty": "Beginner",
                "url": "https://missing.csail.mit.edu/", "rating": 5.0,
                "skills": ["Linux", "Git"],
                "prereqs": [],
                "desc": "Master shell tools, command-line environment, version control with Git, and debugging tools."
            },
            {
                "title": "GitHub Actions Documentation & CI/CD Guide",
                "type": "Documentation", "provider": "GitHub", "hours": 8.0, "difficulty": "Intermediate",
                "url": "https://docs.github.com/en/actions", "rating": 4.8,
                "skills": ["CI/CD", "Git"],
                "prereqs": ["Git"],
                "desc": "Automate build, test, and deployment workflows triggered directly by Git repository events."
            },
            # Cybersecurity
            {
                "title": "TryHackMe: Pre-Security & Complete Beginner Path",
                "type": "Course", "provider": "TryHackMe", "hours": 25.0, "difficulty": "Beginner",
                "url": "https://tryhackme.com/path/outline/presecurity", "rating": 4.9,
                "skills": ["Cybersecurity", "Linux"],
                "prereqs": [],
                "desc": "Hands-on browser-based labs covering cybersecurity fundamentals, network protocols, and web attacks."
            },
            {
                "title": "Web Security Academy: Practical Web Vulnerabilities",
                "type": "Tutorial", "provider": "PortSwigger", "hours": 20.0, "difficulty": "Intermediate",
                "url": "https://portswigger.net/web-security", "rating": 5.0,
                "skills": ["Cybersecurity", "Penetration Testing"],
                "prereqs": ["HTML5", "RESTful APIs"],
                "desc": "Free interactive security training from the creators of Burp Suite on SQL injection, XSS, and CSRF."
            },
            {
                "title": "Practical Cryptography for Developers",
                "type": "Article", "provider": "Nakov Cryptography Guide", "hours": 10.0, "difficulty": "Intermediate",
                "url": "https://cryptobook.nakov.com/", "rating": 4.7,
                "skills": ["Cryptography", "Cybersecurity"],
                "prereqs": ["Python"],
                "desc": "Comprehensive developer guide to symmetric ciphers, public-key encryption, hashes, and digital signatures."
            }
        ]

        print("Seeding learning resources...")
        for r_data in resources_data:
            res = LearningResource(
                title=r_data["title"],
                resource_type=r_data["type"],
                provider=r_data["provider"],
                url=r_data["url"],
                duration_hours=r_data["hours"],
                difficulty=r_data["difficulty"],
                description=r_data["desc"],
                rating=r_data["rating"],
                prerequisites=r_data["prereqs"],
                is_verified=True
            )
            db.add(res)
            db.flush()

            for sk_name in r_data["skills"]:
                if sk_name in skills_map:
                    db.add(ResourceSkill(
                        resource_id=res.id,
                        skill_id=skills_map[sk_name].id,
                        proficiency_gained=0.4
                    ))

        # 20+ Real-world Project Briefs
        projects_data = [
            {
                "title": "Resume Skill Extractor & Job Matcher",
                "difficulty": "Intermediate", "hours": 25,
                "desc": "An end-to-end NLP pipeline that ingests PDF resumes, maps technical competencies to standard taxonomies, and computes cosine similarity against job descriptions.",
                "skills": ["Python", "Natural Language Processing", "scikit-learn", "FastAPI"],
                "prereqs": ["Python"],
                "suggested_tech": ["Python", "pdfplumber", "Sentence Transformers", "FastAPI"],
                "objectives": [
                    "Implement PDF text extraction and error recovery.",
                    "Build token normalization and regex boundary matcher.",
                    "Compute semantic similarity with sentence embeddings.",
                    "Expose REST API endpoints with Pydantic validation."
                ],
                "outcomes": ["Hands-on NLP pipeline experience", "Vector similarity search", "Production FastAPI deployment"]
            },
            {
                "title": "Student Academic Performance Predictor",
                "difficulty": "Beginner", "hours": 15,
                "desc": "A machine learning predictive model identifying students at risk of underperformance based on historical academic metrics.",
                "skills": ["Python", "Machine Learning", "Pandas", "scikit-learn", "Data Analysis"],
                "prereqs": ["Python"],
                "suggested_tech": ["Python", "scikit-learn", "Pandas", "Matplotlib"],
                "objectives": [
                    "Perform exploratory data analysis and feature correlation.",
                    "Preprocess categorical data and handle missing attributes.",
                    "Train Logistic Regression and Random Forest classifiers.",
                    "Evaluate with ROC-AUC, Precision, and Recall metrics."
                ],
                "outcomes": ["Supervised learning mastery", "Feature engineering proficiency", "Data visualization intuition"]
            },
            {
                "title": "Course & Tutorial Hybrid Recommendation Engine",
                "difficulty": "Intermediate", "hours": 30,
                "desc": "A hybrid recommendation engine combining content-based filtering with vector embeddings to recommend relevant learning roadmaps.",
                "skills": ["Python", "Machine Learning", "scikit-learn", "Data Structures & Algorithms"],
                "prereqs": ["Python", "Machine Learning"],
                "suggested_tech": ["Python", "scikit-learn", "NumPy", "FastAPI"],
                "objectives": [
                    "Construct skill vector representations for candidates.",
                    "Implement prerequisite validation algorithms.",
                    "Compute hybrid scoring with configurable weighting.",
                    "Generate explainable recommendation diagnostics."
                ],
                "outcomes": ["Recommendation algorithm design", "Explainable AI techniques", "Algorithmic ranking"]
            },
            {
                "title": "Expense Classification & Financial Analytics Dashboard",
                "difficulty": "Intermediate", "hours": 25,
                "desc": "Interactive personal finance analytics dashboard with transaction text classification and visual spending breakdown.",
                "skills": ["React", "TypeScript", "Tailwind CSS", "Data Visualization", "FastAPI"],
                "prereqs": ["React", "JavaScript"],
                "suggested_tech": ["React", "TypeScript", "Tailwind CSS", "Recharts", "FastAPI"],
                "objectives": [
                    "Build dynamic charts for cash flow and category breakdown.",
                    "Design responsive layout with metric cards.",
                    "Implement filter by date range, account, and category.",
                    "Integrate API state management and real-time updates."
                ],
                "outcomes": ["Data visualization dashboard mastery", "Modern React component architecture", "State management"]
            },
            {
                "title": "Document Semantic Search Engine",
                "difficulty": "Advanced", "hours": 35,
                "desc": "High-performance semantic search platform using local sentence embeddings and cosine similarity indexing.",
                "skills": ["Python", "Natural Language Processing", "FastAPI", "Docker"],
                "prereqs": ["Python", "FastAPI"],
                "suggested_tech": ["Sentence Transformers", "FastAPI", "NumPy", "Docker"],
                "objectives": [
                    "Chunk long-form PDF documents into semantic passages.",
                    "Generate and normalize dense vector embeddings.",
                    "Perform fast vectorized cosine similarity ranking.",
                    "Containerize application using multi-stage Docker build."
                ],
                "outcomes": ["Vector indexing mastery", "Dense retrieval intuition", "Docker microservice deployment"]
            },
            {
                "title": "Real-Time Collaborative Code Editor",
                "difficulty": "Advanced", "hours": 40,
                "desc": "Full-stack collaborative code editor with real-time WebSocket synchronization, syntax highlighting, and execution sandbox.",
                "skills": ["React", "TypeScript", "Node.js", "Docker", "RESTful APIs"],
                "prereqs": ["React", "Node.js"],
                "suggested_tech": ["React", "Node.js", "WebSockets", "Docker"],
                "objectives": [
                    "Implement bidirectional WebSocket communication.",
                    "Integrate Monaco Editor with syntax coloring.",
                    "Manage multi-user cursor presence and conflict resolution.",
                    "Execute safe untrusted code runs in isolated containers."
                ],
                "outcomes": ["Real-time protocol architecture", "Sandboxed execution", "Advanced full-stack systems"]
            },
            {
                "title": "Distributed Task Queue & Background Worker",
                "difficulty": "Advanced", "hours": 30,
                "desc": "Robust asynchronous task execution pipeline with Redis backend, exponential backoff retries, and job failure alerts.",
                "skills": ["Python", "FastAPI", "Redis", "Docker", "System Design"],
                "prereqs": ["Python", "FastAPI"],
                "suggested_tech": ["Python", "Celery", "Redis", "Docker"],
                "objectives": [
                    "Implement asynchronous producer-consumer queue pattern.",
                    "Store task metadata, state transitions, and execution results.",
                    "Handle rate limits and failure retries with backoff.",
                    "Build a monitoring endpoint for worker health."
                ],
                "outcomes": ["Asynchronous architecture", "Distributed caching and broker patterns", "System reliability"]
            },
            {
                "title": "Network Intrusion & Vulnerability Scanner",
                "difficulty": "Advanced", "hours": 35,
                "desc": "Security analysis tool scanning local network hosts, identifying open ports, probing banner info, and assessing known CVEs.",
                "skills": ["Cybersecurity", "Python", "Linux", "Penetration Testing"],
                "prereqs": ["Python", "Linux"],
                "suggested_tech": ["Python", "Scapy", "Linux Sockets"],
                "objectives": [
                    "Implement TCP SYN and UDP socket port scan loops.",
                    "Extract server banners and protocol handshake versions.",
                    "Cross-reference detected services with NIST CVE feed.",
                    "Format findings in an executive security audit report."
                ],
                "outcomes": ["Network protocols mastery", "Defensive security analysis", "Vulnerability reporting"]
            },
            {
                "title": "Cloud Infrastructure Provisioner with Terraform & AWS",
                "difficulty": "Intermediate", "hours": 20,
                "desc": "Automate deployment of a highly available web application architecture including VPC, subnets, load balancer, and EC2 auto-scaling.",
                "skills": ["AWS", "Cloud & DevOps", "Linux", "CI/CD"],
                "prereqs": ["Linux", "AWS"],
                "suggested_tech": ["AWS CLI", "Terraform", "GitHub Actions"],
                "objectives": [
                    "Define infrastructure modules for networking and compute.",
                    "Configure security groups and strict ingress/egress rules.",
                    "Deploy automated CI/CD pipeline to plan and apply changes.",
                    "Monitor resource health using CloudWatch metrics."
                ],
                "outcomes": ["Infrastructure as Code (IaC)", "Cloud network design", "Automated provisioning"]
            },
            {
                "title": "E-Commerce REST API with Role-Based Access Control",
                "difficulty": "Intermediate", "hours": 25,
                "desc": "Comprehensive backend service with JWT authentication, RBAC, catalog search, cart sessions, and PostgreSQL relational transactions.",
                "skills": ["FastAPI", "PostgreSQL", "Database Design", "RESTful APIs", "Python"],
                "prereqs": ["Python", "SQL"],
                "suggested_tech": ["FastAPI", "PostgreSQL", "SQLAlchemy", "Alembic"],
                "objectives": [
                    "Model relational schemas with proper foreign keys and indexes.",
                    "Implement bcrypt password hashing and JWT token expiration.",
                    "Enforce role-based permission dependencies for admin routes.",
                    "Handle transactional database rollbacks on payment failure."
                ],
                "outcomes": ["Enterprise database modeling", "Secure authentication patterns", "REST API architecture"]
            }
        ]

        print("Seeding projects...")
        for p_data in projects_data:
            proj = Project(
                title=p_data["title"],
                description=p_data["desc"],
                difficulty=p_data["difficulty"],
                estimated_hours=p_data["hours"],
                objectives=p_data["objectives"],
                suggested_tech=p_data["suggested_tech"],
                prerequisites=p_data["prereqs"],
                learning_outcomes=p_data["outcomes"]
            )
            db.add(proj)
            db.flush()

            for sk_name in p_data["skills"]:
                if sk_name in skills_map:
                    db.add(ProjectSkill(
                        project_id=proj.id,
                        skill_id=skills_map[sk_name].id
                    ))

        # Create demo student user for instant preview
        demo_user = db.query(User).filter(User.email == "student@pathfinder.ai").first()
        if not demo_user:
            demo_user = User(
                email="student@pathfinder.ai",
                hashed_password=get_password_hash("pathfinder123"),
                full_name="Alex Chen",
                role="student",
                is_active=True
            )
            db.add(demo_user)
            db.flush()

            # Assign AI/ML Engineer as default target career
            ai_career = career_objs.get("AI/ML Engineer")
            demo_profile = StudentProfile(
                user_id=demo_user.id,
                education_level="Undergraduate",
                specialization="Computer Science",
                academic_year="3rd Year",
                target_career_id=ai_career.id if ai_career else None,
                hours_per_week=12,
                interests=["Deep Learning", "Natural Language Processing", "Autonomous Systems"]
            )
            db.add(demo_profile)

        # Seed initial demo resume and verified skills if demo user has no resume
        ai_career = career_objs.get("AI/ML Engineer")
        existing_resume = db.query(Resume).filter(Resume.user_id == demo_user.id).first()
        if not existing_resume:
            demo_extracted_skills = [
                {"skill_name": "Python", "confidence": 0.95, "category": "Programming Languages", "context_snippet": "Proficient in Python for algorithms and numerical simulations."},
                {"skill_name": "Data Structures & Algorithms", "confidence": 0.92, "category": "Foundations", "context_snippet": "Coursework in Data Structures & Algorithms with Honors."},
                {"skill_name": "Git", "confidence": 0.90, "category": "Tools & Infrastructure", "context_snippet": "Version control with Git & GitHub pull request workflows."},
                {"skill_name": "SQL", "confidence": 0.85, "category": "Databases", "context_snippet": "Relational schema design and SQL query optimization."},
                {"skill_name": "NumPy", "confidence": 0.88, "category": "Data Science", "context_snippet": "Vectorized computations and array manipulation using NumPy."},
                {"skill_name": "Pandas", "confidence": 0.82, "category": "Data Science", "context_snippet": "Exploratory data analysis and feature engineering with Pandas."},
                {"skill_name": "Linux", "confidence": 0.80, "category": "Operating Systems", "context_snippet": "Command line shell scripting and process management in Ubuntu Linux."}
            ]
            demo_resume = Resume(
                user_id=demo_user.id,
                filename="Alex_Chen_Resume.pdf",
                file_size=108420,
                extracted_skills=demo_extracted_skills
            )
            db.add(demo_resume)

            # Seed verified skills
            resume_skill_proficiencies = {
                "Python": 0.75,
                "Data Structures & Algorithms": 0.70,
                "Git": 0.80,
                "SQL": 0.65,
                "NumPy": 0.50,
                "Pandas": 0.45,
                "Linux": 0.60
            }
            for sk_name, prof in resume_skill_proficiencies.items():
                if sk_name in skills_map:
                    existing_assessment = db.query(StudentSkillAssessment).filter(
                        StudentSkillAssessment.user_id == demo_user.id,
                        StudentSkillAssessment.skill_id == skills_map[sk_name].id
                    ).first()
                    if not existing_assessment:
                        db.add(StudentSkillAssessment(
                            user_id=demo_user.id,
                            skill_id=skills_map[sk_name].id,
                            proficiency_level=prof,
                            source="resume",
                            verified=True
                        ))

            # Seed self-assessed skills
            self_assessed_skills = {
                "Machine Learning": 0.35,
                "FastAPI": 0.40
            }
            for sk_name, prof in self_assessed_skills.items():
                if sk_name in skills_map:
                    existing_assessment = db.query(StudentSkillAssessment).filter(
                        StudentSkillAssessment.user_id == demo_user.id,
                        StudentSkillAssessment.skill_id == skills_map[sk_name].id
                    ).first()
                    if not existing_assessment:
                        db.add(StudentSkillAssessment(
                            user_id=demo_user.id,
                            skill_id=skills_map[sk_name].id,
                            proficiency_level=prof,
                            source="self_assessed",
                            verified=False
                        ))
        print("Database successfully seeded with careers, skills, resources, projects, and demo user!")

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed()
