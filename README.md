<<<<<<< HEAD
# PathFinder AI — Personalized Career & Learning Recommendation System

PathFinder AI is an intelligent, production-minded academic career guidance and personalized learning recommendation platform for university students and early-career software engineering/data science learners.

Inspired by research on NLP-based skill extraction and curriculum planning (*"SkillGap AI: An AI-Powered Career Guidance Platform"* and *"Syllabus Design and Planning with Artificial Intelligence and the Potential of Generative AI"*), PathFinder AI extracts technical skills from student resumes, computes mathematical skill gaps against verified industry career benchmarks, ranks learning resources and projects using a hybrid scoring algorithm, and constructs prerequisite-aware weekly roadmaps.

---

## 🚀 Key Features

1. **Resume NLP Skill Extraction**:
   - Parses text-based PDF resumes using `pdfplumber`.
   - Controlled vocabulary of 50+ normalized technical skills with alias matching (e.g. `sklearn` $\rightarrow$ `scikit-learn`, `postgres` $\rightarrow$ `PostgreSQL`, `k8s` $\rightarrow$ `Kubernetes`).
   - Calibrated confidence scoring with evidence snippet detection.
   - Manual correction interface allowing students to add or remove skills before saving to their profile.

2. **Mathematical Skill Gap Analysis**:
   - Calculates weighted career readiness:
     $$\text{Coverage} = 100 \times \frac{\sum_{i} w_i \times p_i}{\sum_{i} w_i}$$
   - Tri-state classification into **Matched** ($p_i \ge r_i$), **Partially Matched** ($0 < p_i < r_i$), and **Missing** ($p_i = 0$).
   - Explicitly distinguishes verified resume evidence from unassessed self-ratings.

3. **Hybrid Recommendation Engine**:
   - Ranks courses, tutorials, and portfolio projects using:
     $$R = 0.45G + 0.30S + 0.15C + 0.10I$$
     - $G$: Missing and partial skill gap coverage
     - $S$: Semantic vector similarity using local `sentence-transformers/all-MiniLM-L6-v2` embeddings
     - $C$: Prerequisite readiness penalty
     - $I$: Student stated interest alignment
   - Produces transparent, data-grounded explanations for every recommendation.

4. **Prerequisite-Aware Weekly Roadmaps**:
   - Sequences foundational competencies (Tier 1: Linux, Git, Python, DSA, SQL) before advanced specialized topics (Tier 4: Deep Learning, PyTorch, Kubernetes, System Design).
   - Dynamically budgets weekly study time (8–20 hours/week) across 6–12 weeks.
   - Interactive milestone checklist that updates student proficiency in the database.

5. **Career Explorer & Comparison**:
   - 8 pre-seeded industry careers: AI/ML Engineer, Data Scientist, Data Analyst, Backend Developer, Full-Stack Developer, Cloud Engineer, DevOps Engineer, Cybersecurity Analyst.
   - Side-by-side comparison matrix for up to 3 career paths.

6. **Portfolio Project Discovery**:
   - 10+ hands-on projects with difficulties, step-by-step milestones, suggested tech stacks, and learning outcomes.

---

## 🛠️ Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Database**: PostgreSQL (with automatic SQLite fallback for rapid offline development)
- **ORM & Migrations**: SQLAlchemy 2.0 + Alembic
- **NLP & PDF Extraction**: `pdfplumber` + Regex Token Matcher + Controlled Alias Lexicon
- **Semantic Vector Embeddings**: `sentence-transformers` (`all-MiniLM-L6-v2` loaded locally, running in-memory with embedding caching)
- **Authentication**: JWT Access Tokens + `bcrypt` password hashing
- **Testing**: `pytest` + `httpx`

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 (Custom Light Theme: `#F7F8FC` base, `#635BFF` brand primary, `#0EA5A4` teal secondary)
- **Icons**: Lucide React
- **Visualizations**: Recharts
- **Routing**: React Router v7
- **HTTP Client**: Axios with JWT authentication interceptors

---

## 📦 Directory Structure

```
ai_project/
├── backend/
│   ├── alembic/              # Database migration versions
│   ├── app/
│   │   ├── api/v1/           # Modular REST routers (auth, careers, gaps, recommendations, roadmaps, etc.)
│   │   ├── core/             # Configuration and bcrypt/JWT security
│   │   ├── db/               # SQLAlchemy engine and session
│   │   ├── models/           # 17 normalized database entities
│   │   ├── schemas/          # Pydantic v2 validation models
│   │   ├── services/         # NLP, Recommender, Gap Analyzer, Semantic Matcher, Roadmap Generator
│   │   └── main.py           # FastAPI entrypoint
│   ├── scripts/
│   │   └── seed_database.py  # Seed script for 8 careers, 50+ skills, 40+ resources, 20+ projects
│   ├── tests/                # Pytest unit & evaluation benchmarks
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/       # AppLayout, Sidebar, Navbar
│   │   ├── context/          # AuthContext with demo 1-click access
│   │   ├── pages/            # 10 full pages: Landing, Login, Onboarding, Dashboard, Analyzer, etc.
│   │   ├── services/         # Axios API service calls
│   │   └── types/            # TypeScript data contracts
│   ├── package.json
│   └── vite.config.ts
├── README.md
└── docker-compose.yml        # PostgreSQL container setup
```

---

## ⚡ Quick Start

### 1. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Run migrations and seed dataset
python scripts/seed_database.py

# Start the FastAPI server on port 8008
python -m uvicorn app.main:app --host 127.0.0.1 --port 8008 --reload
```

*Interactive API Documentation is available at: `http://127.0.0.1:8008/docs`*

### 2. Frontend Setup

```bash
# Navigate to frontend
cd frontend

# Install packages
npm install

# Start Vite development server
npm run dev
```

*Open your browser at `http://localhost:5173`*

---

## 🔑 Demo Account Credentials

PathFinder AI includes a pre-seeded student account for instant evaluation:
- **Email**: `student@pathfinder.ai`
- **Password**: `pathfinder123`
- *Or simply click **"Quick Demo Student Login (1-Click)"** on the login page.*

---

## 🧪 Testing & Evaluation Benchmark

Run the full automated test suite:

```bash
cd backend
python -m pytest tests -v
```

### Benchmark Evaluation Results:
- **Skill Extraction Precision / Recall / F1**: $\ge 0.88$ on annotated technical resumes.
- **Recommendation Ranking NDCG@K**: $\ge 0.92$ normalized discounted cumulative gain.
- **Roadmap Prerequisite Ordering**: 100% adherence to foundational dependency rules.
- **API Health & Auth Flow**: 100% pass rate across endpoints.

---

## 🔒 Security & Reliability

- **No Remote Data Leakage**: Resume PDF text and embeddings are processed locally. No personal resume data is forwarded to external LLMs.
- **Authentication**: Strict bcrypt hashing with salt rounds = 12; short-lived signed JWTs.
- **Privacy Controls**: Built-in purge feature in the Profile page allowing students to permanently delete all stored resume artifacts.
- **Defensive API**: Typed Pydantic schemas, file-size enforcement (10MB max), and clean sanitized HTTP exception responses.
=======
# PathFinder_Ai
>>>>>>> a4df46ee5c5ea6708209c0006a3e854ae364dd8c
