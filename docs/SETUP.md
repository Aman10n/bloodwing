# Local Setup

## Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB locally or through Atlas
- A Groq or Gemini API key only if you want external AI responses

## Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Edit `backend/.env` before starting the service. Keep real credentials out of Git.

Verify the service at:

- API: `http://localhost:8000`
- OpenAPI docs: `http://localhost:8000/docs`

## Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. The Vite development server proxies `/api` requests to `http://localhost:8000`.

## MongoDB Atlas

1. Create a cluster and a database user.
2. Add your current development IP to the Atlas network access list.
3. Copy the connection string into `MONGODB_URL` in `backend/.env`.
4. Set `MONGODB_DB=bloodwing` or another database name.

## Deployment notes

- Build the frontend with `npm run build` and deploy the generated app to a static-capable host.
- Run the FastAPI service with Uvicorn or another ASGI server.
- Set production secrets in the host's environment-variable manager.
- Replace all demo credentials and restrict `ALLOWED_ORIGINS`.
- Do not use development deployments for real health or patient data.
