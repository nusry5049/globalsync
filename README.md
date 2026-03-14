# Weather Fusion: Production Deployment Guide

This repository contains the full source code for the Weather Fusion platform.

## 🚀 Deployment Instructions

### Option 1: Docker (Single Command)
Ensure you have Docker and Docker Compose installed.
```bash
docker compose up --build
```

### Option 2: Manual Setup

#### Backend (FastAPI)
1. `cd backend`
2. `pip install -r requirements.txt`
3. `python -m uvicorn app.main:app --port 8000`

#### Frontend (Next.js)
1. `cd frontend`
2. `npm install`
3. `npm run build`
4. `npm run start`

## 🔑 Environment Variables
Create a `.env` in the root or appropriate subdirectories:
- `OPENWEATHERMAP_API_KEY`
- `WEATHERAPI_API_KEY`
- `EXCHANGERATE_API_KEY`
- `GNEWS_API_KEY`

---
© 2026 Weather Fusion Technologies
