# Bloodwing

A full-stack mental-wellness platform prototype with role-oriented dashboards, journaling, mood tracking, and AI-assisted check-ins.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8?logo=pwa&logoColor=white)

## Project focus

Bloodwing explores how a single platform can support patients, clinicians, and administrators while keeping daily wellness interactions approachable. It combines a React progressive web app with a FastAPI service, MongoDB persistence, and optional LLM integrations.

## Capabilities

- Separate patient, doctor, and administrator experiences
- Daily check-ins with generated insights and recommendations
- Mood-aware wellness chatbot with sentiment and crisis-keyword handling
- Mood gauge, journal entries, tasks, and guided exercises
- Doctor discovery and appointment-oriented workflows
- Progressive web app support and responsive dashboards
- Optional Groq and Gemini integrations with local configuration

## Architecture

```mermaid
flowchart LR
    UI[React PWA] -->|REST| API[FastAPI]
    API --> DB[(MongoDB)]
    API --> AI[Groq or Gemini]
    API --> NLP[Sentiment services]
```

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS, Framer Motion, Zustand |
| Backend | FastAPI, Pydantic, Motor, Uvicorn |
| Data | MongoDB |
| AI | Groq and Gemini integrations, custom sentiment logic |

## Run locally

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB locally or through Atlas

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API runs at `http://localhost:8000`; interactive documentation is available at `http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. Vite proxies `/api` calls to the local backend.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URL` | Yes | MongoDB connection string |
| `MONGODB_DB` | No | Database name; defaults to `bloodwing` |
| `GROQ_API_KEY` | No | Groq-backed AI responses |
| `GEMINI_API_KEY` | No | Gemini-backed AI responses |
| `SECRET_KEY` | Yes outside a throwaway demo | Application signing secret |
| `ALLOWED_ORIGINS` | No | JSON list of permitted frontend origins |

Use the included `backend/.env.example` as a safe template. Never commit real keys.

## Demo-data warning

Seeded accounts and passwords are for isolated local testing only. Replace every demo credential before deployment and never reuse those values for another account or service.

## Repository layout

```text
bloodwing/
├── frontend/    # React PWA
├── backend/     # FastAPI service
├── ml/          # Experiments and model-related work
└── docs/        # Setup documentation
```

## Safety and privacy

- This is an educational prototype, not a medical device or a substitute for professional care.
- Automated sentiment or crisis detection can miss context and must not be the sole basis for a clinical decision.
- Do not enter real patient records or confidential health information into a development deployment.
- Production use requires verified clinical workflows, encryption, access controls, audit logs, consent, retention policies, and applicable regulatory review.
- Anyone in immediate danger should contact local emergency or crisis services.

## Roadmap

- Multilingual support for Indian languages
- Voice and accessibility improvements
- Longitudinal mood analytics with explicit user consent
- Clinician-reviewed wellness content
- Production-grade authentication and privacy controls

## Author

Built by [Aman Koley](https://github.com/Aman10n).
