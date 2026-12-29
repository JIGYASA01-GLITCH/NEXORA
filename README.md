# NEXORA
### Intelligence Beyond Headlines.

<p align="center"> </p>

![AI Powered](https://img.shields.io/badge/AI%20Powered-News%20Intelligence-7C3AED?style=for-the-badge)
![Research](https://img.shields.io/badge/Platform-Research%20%26%20Analytics-2563EB?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Frontend-Next.js%2016-black?style=for-the-badge&logo=next.js)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi)

**From breaking news to connected intelligence.**

An AI-powered platform for discovering, analyzing, researching, and understanding the relationships behind global news.

[**Live Application**](https://nexora-three-inky.vercel.app/) · [**API Documentation**](https://nexora-lvnd.onrender.com/docs) · [Architecture](#architecture) · [Get Started](#getting-started)

---

## The Vision

**News is everywhere. Meaningful intelligence is not.**

Traditional news platforms help people read what happened. NEXORA aims to help them understand:

- What is happening across different industries?
- Which organizations and technologies are connected?
- How are important topics evolving over time?
- What evidence supports a particular research question?
- Which developments deserve attention?

NEXORA brings news ingestion, intelligent retrieval, AI-assisted research, entity relationship analysis, and trend analytics into one unified workspace.

> Don't just consume information. Connect it. Analyze it. Understand it.

---

## Platform Capabilities

| Module | What it does | Core Engineering |
|---|---|---|
| News Intelligence | Collects, organizes and ranks news | RSS ingestion, deduplication, ranking |
| Discover | Explores news based on preferences | Category personalization |
| Research Workspace | Answers research queries using retrieved evidence | Lexical retrieval, Gemini, source references |
| Knowledge Graph | Explores connections between recognized entities | Entity extraction, co-occurrence |
| Trend Analysis | Tracks category-level news activity | Time-series aggregation |
| Saved Stories | Preserves bookmarked articles | Local persistence |
| Settings | Manages preferred news categories | Browser local storage |

---

## How NEXORA Works

### The Intelligence Pipeline

```text
       RSS NEWS SOURCES
              |
              v
      AUTOMATED INGESTION
              |
              v
       ARTICLE PROCESSING
              |
              v
         DEDUPLICATION
              |
              v
       RELEVANCE RANKING
              |
              v
      POSTGRESQL DATABASE
              |
     +--------+---------+----------+
     |        |         |          |
     v        v         v          v
    NEWS   EVIDENCE   KNOWLEDGE   TREND
    FEED   RETRIEVAL   GRAPH     ANALYSIS
             |
             v
          GEMINI AI
             |
             v
     GROUNDED RESEARCH
        WITH SOURCES
             |
             v
       NEXORA WORKSPACE
```

### Research Intelligence Workflow

NEXORA's research workflow is designed to ground AI-generated answers in retrieved news evidence.

```text
 USER
  |
  v
 NEXT.JS RESEARCH WORKSPACE
  |
  | Submit research query
  v
 FASTAPI RESEARCH ENDPOINT
  |
  v
 EVIDENCE RETRIEVAL SERVICE
  |
  | Search relevant articles
  v
 POSTGRESQL DATABASE
  |
  | Return supporting articles
  v
 GEMINI AI
  |
  | Generate evidence-grounded response
  v
 RESEARCH API
  |
  | Answer + source references
  v
 NEXT.JS WORKSPACE
  |
  v
 USER
```

---

## Intelligence Modules

### 01 — News Intelligence

A continuously updated news collection and retrieval system.

- RSS-based news collection.
- PostgreSQL-backed article storage.
- URL-based duplicate detection.
- Relevance-based ranking.
- Latest and oldest sorting.
- News statistics and category information.

### 02 — Personalized Discovery

A news experience that adapts to user-selected interests.

- Select preferred news categories.
- Persist preferences using browser local storage.
- Prioritize preferred categories in the personalized feed.
- Explore news through personalized discovery.

### 03 — Evidence-Grounded Research

An AI research assistant that uses retrieved articles as supporting evidence.

**Research pipeline:**

1. Natural-language query submission.
2. Lexical relevance-based article retrieval.
3. Selection of supporting news evidence.
4. Gemini-powered response generation.
5. Source references such as `[S1]` for traceability.

The objective is to make research responses more transparent and connected to the underlying information.

### 04 — Knowledge Graph

Discover relationships between organizations, technologies, topics, and locations mentioned in collected news.

**Current implementation:**

- Curated dictionary-based entity extraction.
- Entity mention tracking.
- Article co-occurrence-based relationships.
- Connected entity exploration.
- Supporting article evidence.

**Entity relationship pipeline:**

```text
 NEWS ARTICLES
      |
      v
 ENTITY EXTRACTION
      |
      v
 RECOGNIZED ENTITIES
      |
      v
 CO-OCCURRENCE ANALYSIS
      |
      v
 RELATIONSHIP GENERATION
      |
      v
 KNOWLEDGE GRAPH
      |
      v
 SUPPORTING ARTICLE EVIDENCE
```

The current implementation uses a curated entity dictionary rather than claiming unrestricted NLP entity extraction.

### 05 — Trend Analysis

Understand how news coverage changes across categories.

- 7-day analysis.
- 30-day analysis.
- 90-day analysis.
- Daily and weekly aggregation.
- Leading category identification.
- Category-level article counts.
- Time-series visualization.

### 06 — Persistent Saved Stories

- Save articles from news feeds.
- Persist article IDs and article details.
- Maintain saved stories across browser refreshes.
- Access saved content through a dedicated workspace.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Visualization | Recharts |
| UI Icons | Lucide React |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Supabase |
| ORM | SQLAlchemy |
| Migrations | Alembic |
| AI Integration | Google Gemini API |
| News Ingestion | RSS, Feedparser |
| Retrieval | Lexical relevance scoring |
| Deployment | Vercel, Render |
| Automation | GitHub Actions |

### Built With

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?style=flat-square&logo=githubactions)

---

## Architecture

NEXORA follows a layered architecture separating the user interface, backend APIs, intelligence services, persistent storage, and AI integration.

```text
+------------------------------------------------------+
|                  PRESENTATION LAYER                  |
|                                                      |
|       Next.js Application | React | TypeScript       |
|                                                      |
|  Dashboard | Discover | Research | Graph | Trends    |
+---------------------------+--------------------------+
                            |
                            v
+------------------------------------------------------+
|                   APPLICATION LAYER                 |
|                                                      |
|                       FastAPI                        |
|                                                      |
|    News API | Research API | Knowledge Graph API     |
|                    Trends API                        |
+---------------------------+--------------------------+
                            |
                            v
+------------------------------------------------------+
|                  INTELLIGENCE LAYER                  |
|                                                      |
|  News Ingestion       | Deduplication & Ranking      |
|  Evidence Retrieval   | Entity Relationship Analysis|
|  Trend Aggregation                                  |
+---------------------------+--------------------------+
                            |
                 +----------+----------+
                 |                     |
                 v                     v
+---------------------------+  +-----------------------+
|       DATA LAYER          |  |       AI LAYER        |
|                           |  |                       |
|  Supabase PostgreSQL      |  |  Google Gemini API    |
|                           |  |                       |
+---------------------------+  +-----------------------+
```

---

## Project Structure

```text
NEXORA/
│
├── .github/
│   └── workflows/
│       └── refresh-news.yml
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── news.py
│   │   │   ├── research.py
│   │   │   ├── knowledge_graph.py
│   │   │   └── trends.py
│   │   │
│   │   ├── core/
│   │   ├── intelligence/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── tests/
│   ├── requirements.txt
│   └── run_ingestion.py
│
├── database/
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── context/
│   │
│   └── package.json
│
└── README.md
```

---

## API Reference

**Production API Base URL**

`https://nexora-lvnd.onrender.com/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | API health check |
| GET | `/health/database` | Database connectivity |
| GET | `/news` | Retrieve news articles |
| POST | `/news` | Create an article |
| GET | `/news/stats` | News statistics |
| GET | `/news/events` | Event-related articles |
| GET | `/news/signals` | News signals |
| POST | `/news/refresh` | Authenticated ingestion trigger |
| POST | `/research/ask` | Evidence-grounded research |
| GET | `/knowledge-graph` | Entity relationship data |
| GET | `/trends` | News trend analytics |

[**Explore NEXORA API Documentation**](https://nexora-lvnd.onrender.com/docs)

---

## Automated News Ingestion

NEXORA uses GitHub Actions to automate news ingestion.

```text
 SCHEDULED TRIGGER
        |
        v
  GITHUB ACTIONS
        |
        v
 PYTHON 3.12 ENVIRONMENT
        |
        v
 INSTALL DEPENDENCIES
        |
        v
 VALIDATE DATABASE SECRET
        |
        v
 RUN INGESTION SCRIPT
        |
        v
 POSTGRESQL DATABASE
```

**Workflow details:**

- Scheduled execution every 30 minutes.
- Manual execution through workflow dispatch.
- Python 3.12 environment.
- Dependency installation.
- Database connection validation.
- Execution of `python run_ingestion.py`.

Required GitHub Actions secret:

`NEXORA_DATABASE_URL`

Workflow file: `.github/workflows/refresh-news.yml`

---

## Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm
- PostgreSQL / Supabase account
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/JIGYASA01-GLITCH/NEXORA.git
cd NEXORA
```

### 2. Backend Configuration

```bash
cd backend
python -m venv .venv
```

Activate on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create `backend/.env`:

```env
APP_NAME=NEXORA
APP_VERSION=0.1.0
ENVIRONMENT=development

DATABASE_URL=your_postgresql_connection_string

SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

NEWS_REFRESH_TOKEN=your_refresh_token
NEWSMIND_API_BASE_URL=

EMBEDDING_MODEL=sentence-transformers/all-MiniLM-L6-v2
```

Start the backend:

```bash
uvicorn app.main:app --reload
```

Backend: `http://localhost:8000`

API documentation: `http://localhost:8000/docs`

### 3. Frontend Configuration

Open a separate terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend: `http://localhost:3000`

---

## Testing & Verification

### Backend Tests

Run inside the backend directory:

```bash
python -m pytest tests -v
```

### Frontend Production Build

Run inside the frontend directory:

```bash
npm run build
```

---

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |
| Scheduled Ingestion | GitHub Actions |

[![Live Application](https://img.shields.io/badge/OPEN%20LIVE%20APPLICATION-7C3AED?style=for-the-badge&logo=vercel&logoColor=white)](https://nexora-three-inky.vercel.app/)

[![API Documentation](https://img.shields.io/badge/EXPLORE%20API-2563EB?style=for-the-badge&logo=fastapi&logoColor=white)](https://nexora-lvnd.onrender.com/docs)

---

## Engineering Principles

NEXORA is built around practical engineering concepts:

- **Data Engineering:** Automated collection, processing, and storage.
- **Information Retrieval:** Finding relevant evidence from stored news.
- **AI Integration:** Using LLMs for evidence-grounded research.
- **Explainability:** Connecting research responses with supporting sources.
- **Graph Analytics:** Discovering entity co-occurrence relationships.
- **Time-Series Analysis:** Understanding category-level news activity.
- **Personalization:** Adapting content based on user preferences.

> Gemini-generated summaries alone do not constitute an advanced AI system. NEXORA focuses on the engineering surrounding AI: retrieval, ranking, evidence grounding, data pipelines, and structured analysis.

---

## Development Roadmap

| Area | Current Direction |
|---|---|
| News Ingestion | Implemented |
| News Ranking & Deduplication | Implemented |
| Personalized Preferences | Implemented |
| Persistent Bookmarks | Implemented |
| Research Infrastructure | Implemented; live generation reliability being refined |
| Knowledge Graph | Implemented with curated extraction |
| Trend Analytics | Implemented |
| Workspace Navigation | Further refinement planned |

---

## Project Links

| Resource | Link |
|---|---|
| Live Application | [NEXORA](https://nexora-three-inky.vercel.app/) |
| Backend | [Render](https://nexora-lvnd.onrender.com) |
| API Documentation | [Swagger UI](https://nexora-lvnd.onrender.com/docs) |
| Source Code | [GitHub Repository](https://github.com/JIGYASA01-GLITCH/NEXORA) |

---

### NEXORA
*Turning Information Into Intelligence.*

Built with Python, Next.js, PostgreSQL, and AI.
