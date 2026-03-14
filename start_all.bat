@echo off
echo Starting Weather Fusion App...

start "Weather Fusion Backend" cmd /c "cd backend && venv\Scripts\activate.bat && uvicorn app.main:app --reload --port 8000"

start "Weather Fusion Frontend" cmd /c "cd frontend && npm run dev"

echo Both services are starting!
echo Frontend will be at http://localhost:3000
echo Backend API will be at http://localhost:8000
