# Infrastructure Notes

## Deployment Target
- **Frontend:** Vercel (Optimized for Next.js App Router).
- **Backend:** Google Cloud Run or Render.com (Containerized FastAPI service).
- **Database:** SQLite is used for demonstration/local development. For a full production rollout, swap `DATABASE_URL` to a PostgreSQL instance (e.g., Supabase or Neon).
- **Caching:** Redis (e.g., Upstash) for rate limiting and rapid forecast caching.

## CI/CD Pipeline
- GitHub Actions for automated testing.
- On Push to `main`:
  1. Run `pytest` on the backend.
  2. Run `npm run lint` and `npm run test` on the frontend.
  3. Deploy backend container if passes.
  4. Deploy frontend to Vercel if passes.

## Secrets Management
- DO NOT commit `.env` to version control.
- In Vercel, inject environment variables in the Project Settings -> Environment Variables.
- In Cloud Run, use Google Secret Manager to inject API keys into the container environment.
