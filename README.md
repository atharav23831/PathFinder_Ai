# 🧭 PathFinder AI

**A career-guidance platform that reads your resume, measures your skill gaps against industry benchmarks with a transparent formula, and builds a prerequisite-aware weekly roadmap to close them.**

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React%2019-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20v4-06B6D4?logo=tailwindcss&logoColor=white)
![Tests](https://img.shields.io/badge/tests-pytest-0A9EDC?logo=pytest&logoColor=white)

Most career tools give generic advice. PathFinder AI is built around three questions: **what does this career actually require, where do I stand today, and what should I learn first?** It answers each with auditable logic instead of a black box, and it separates *verified resume evidence* from *self-reported proficiency*.

<p align="center">
  <img src="docs/screenshots/02-dashboard.png" alt="PathFinder AI dashboard with readiness score, next action and competency distribution" width="900"/>
</p>

> Inspired by research on NLP-based skill extraction and AI-assisted curriculum planning (*"SkillGap AI: An AI-Powered Career Guidance Platform"* and *"Syllabus Design and Planning with Artificial Intelligence and the Potential of Generative AI"*).

---

## Highlights

| | |
|---|---|
| 📄 **Resume skill extraction** | Parses text-based PDF resumes with `pdfplumber`, matches a controlled vocabulary of 50+ skills (with aliases such as `sklearn` → `scikit-learn`), and shows evidence snippets and confidence. Students can correct the result before saving. |
| 📐 **Transparent skill-gap math** | A weighted coverage score against 8 industry career benchmarks, with every skill classified as *Matched*, *Partially Matched* or *Missing*. |
| 🎯 **Hybrid recommender** | Ranks courses, tutorials and portfolio projects by gap coverage, local semantic similarity (`all-MiniLM-L6-v2`), prerequisite readiness and stated interests, and explains each recommendation. |
| 🗺️ **Prerequisite-aware roadmaps** | Foundations (Linux, Git, Python, DSA, SQL) always come before advanced topics (Deep Learning, PyTorch, Kubernetes, System Design). Weekly hours (8–20) and duration (6–12 weeks) are configurable. |
| 🔒 **Privacy-first** | Resume text and embeddings are processed locally. Nothing is sent to an external LLM, and students can purge all stored resume data. |
| ✅ **Engineered like a product** | Typed Pydantic schemas, SQLAlchemy 2.0 + Alembic migrations, JWT auth with bcrypt, a pytest suite and a modular service layer. |

## Screenshots

| Skill-gap analysis | Prerequisite-aware roadmap |
|:---:|:---:|
| <img src="docs/screenshots/05-skill-gap-analysis.png" alt="Skill gap analysis with weighted coverage formula" width="440"/> | <img src="docs/screenshots/03-learning-roadmap.png" alt="Weekly learning roadmap with milestones" width="440"/> |

| Career explorer and comparison | Portfolio project discovery |
|:---:|:---:|
| <img src="docs/screenshots/04-career-explorer.png" alt="Career explorer with competency weights" width="440"/> | <img src="docs/screenshots/06-project-discovery.png" alt="Gap-targeted portfolio projects" width="440"/> |

<p align="center">
  <img src="docs/screenshots/01-login.png" alt="Login page with one-click demo access" width="700"/>
</p>

## How it works

```mermaid
flowchart LR
    R[Resume PDF] --> X[Skill extractor<br/>pdfplumber + alias lexicon]
    X --> P[(Student profile<br/>verified skills)]
    P --> G[Gap analyzer<br/>weighted coverage]
    B[(Career benchmarks<br/>8 roles · weights)] --> G
    G --> REC[Hybrid recommender<br/>gap + semantic + prereq + interest]
    SEM[MiniLM embeddings<br/>local] --> REC
    G --> RM[Roadmap generator<br/>prerequisite ordering]
    REC --> UI[React dashboard]
    RM --> UI
    G --> UI
```

### 1. Skill-gap analysis

Each career has required skills with an importance weight (1.0–5.0) and a required proficiency. Coverage is the importance-weighted average proficiency:

$$\text{Coverage} = 100 \times \frac{\sum_{i} w_i \times p_i}{\sum_{i} w_i}$$

Every skill is then classified as **Matched** ($p_i \ge r_i$), **Partially Matched** ($0 < p_i < r_i$) or **Missing** ($p_i = 0$). The interface states plainly that the result is a readiness measure against a benchmark, **not an employability score**, and the "what-if" sliders let students see how improving one skill moves their score.

### 2. Hybrid recommendation score

$$R = 0.45G + 0.30S + 0.15C + 0.10I$$

| Term | Meaning |
|---|---|
| $G$ | Coverage of missing and partially matched skills |
| $S$ | Semantic similarity between the student's gaps and the resource, using local `all-MiniLM-L6-v2` embeddings (cached in memory) |
| $C$ | Prerequisite-readiness penalty |
| $I$ | Alignment with the student's stated interests |

Every recommendation carries a short, data-grounded explanation of why it was chosen.

### 3. Roadmap generation

Skills are grouped into tiers (Tier 1: Linux, Git, Python, DSA, SQL, up to Tier 4: Deep Learning, PyTorch, Kubernetes, System Design) and sequenced by topological dependency. Study time is budgeted across weeks, and each week ships with curated resources, deliverables and a project checkpoint. Completing a milestone updates the student's proficiency in the database.

## Features

- **Resume analyzer** with manual add/remove correction before saving
- **Career explorer** with 8 seeded careers (AI/ML Engineer, Data Scientist, Data Analyst, Backend Developer, Full-Stack Developer, Cloud Engineer, DevOps Engineer, Cybersecurity Analyst) and side-by-side comparison of up to 3
- **Skill-gap dashboard** with readiness score, competency distribution and high-priority gaps
- **AI recommendations** across courses, tutorials and projects
- **Portfolio project discovery**: 10+ projects with difficulty, hours, milestones and suggested stacks
- **Learning roadmap** and **progress tracker**
- **Profile and privacy controls**, including permanent deletion of stored resume artifacts

## Tech stack

| Layer | Technologies |
|---|---|
| Backend | FastAPI, Python 3.11+, Pydantic v2 |
| Database | PostgreSQL (SQLite fallback for offline development), SQLAlchemy 2.0, Alembic |
| NLP / ML | `pdfplumber`, regex token matcher with alias lexicon, `sentence-transformers` (`all-MiniLM-L6-v2`, local) |
| Auth | JWT access tokens, `bcrypt` |
| Testing | `pytest`, `httpx` |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Recharts, Lucide, Axios |
| Infra | Docker Compose (PostgreSQL container) |

## Project structure

```text
ai_project/
├── backend/
│   ├── alembic/              # Database migrations
│   ├── app/
│   │   ├── api/v1/           # REST routers: auth, careers, gaps, recommendations, roadmaps ...
│   │   ├── core/             # Config, bcrypt / JWT security
│   │   ├── db/               # SQLAlchemy engine and session
│   │   ├── models/           # 17 normalized entities
│   │   ├── schemas/          # Pydantic v2 models
│   │   ├── services/         # NLP extractor, gap analyzer, recommender, semantic matcher, roadmap generator
│   │   └── main.py           # FastAPI entrypoint
│   ├── scripts/seed_database.py   # Seeds careers, skills, resources, projects
│   ├── tests/                # Unit and evaluation tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/                  # components, context, pages, services, types
├── docker-compose.yml        # PostgreSQL container
└── README.md
```

## Quick start

### 1. Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env                       # adjust database URL and secret key
python scripts/seed_database.py            # creates tables and seeds the dataset
python -m uvicorn app.main:app --host 127.0.0.1 --port 8008 --reload
```

Interactive API docs: **http://127.0.0.1:8008/docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

### 3. Demo account

A seeded local account is available for evaluation:

- **Email:** `student@pathfinder.ai`
- **Password:** `pathfinder123`
- Or click **Quick Demo Student Login (1-Click)** on the login page.

> These credentials exist only in the seeded local database. Change them before any real deployment.

## Testing

```bash
cd backend
python -m pytest tests -v
```

The suite covers skill extraction, recommendation ranking, roadmap prerequisite ordering, and API and authentication flows.

<!--
OPTIONAL: add measured evaluation results ONLY if you can reproduce them and describe the dataset.
Example table:
| Metric | Value | Dataset |
|---|---|---|
| Skill extraction precision / recall / F1 | ... | N annotated resumes, annotated by ... |
| Recommendation NDCG@K | ... | ... |
Interviewers will ask how many resumes, who labelled them, and how the metric was computed.
-->

## Security and privacy

- Resume text and embeddings stay on the local machine; no personal data is forwarded to external LLMs.
- Passwords are hashed with bcrypt, and sessions use short-lived signed JWTs.
- Strict request validation with typed Pydantic schemas, a 10 MB upload limit, and sanitized error responses.
- A profile-level purge permanently deletes stored resume artifacts.

## Limitations

- Skill extraction uses a **controlled vocabulary** (50+ skills) rather than open-ended NLP, so skills outside it are not detected.
- Career benchmarks, resources and projects come from a **curated seed dataset**, not live job-market data.
- Scores indicate readiness against a benchmark. They are **not** an employability prediction.
- Scanned (image-only) PDFs are not supported.

## Roadmap

- [ ] Live job-posting data to keep benchmarks current
- [ ] OCR support for scanned resumes
- [ ] Docker Compose for the full stack (API + frontend + database)
- [ ] CI with GitHub Actions (lint, tests, build)
- [ ] More careers and a user-editable skill taxonomy

## Author

**Atharav Date** · [GitHub](https://github.com/atharav23831) · [LinkedIn](https://linkedin.com/in/atharav-date)
