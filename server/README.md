# Express + Mongo Migration Server

This folder is the new backend target that replaces calls to the old Java/Supabase stack.

## Implemented
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/refresh`
- Profile: `GET /api/profiles/me`, `PUT /api/profiles/me`, `GET /api/profiles/:userId`, `PUT /api/profiles/:userId` (admin)

## Placeholder routes (return safe empty responses)
- `/api/aptitude/*`
- `/api/problems/*`
- `/api/mocks/*`
- `/api/mentor/*`
- `/api/admin/*`
- `/api/leaderboard`

## Run
1. `cd server`
2. `npm install`
3. copy `.env.example` to `.env` and set values
4. `npm run dev`

Frontend is wired to `VITE_API_BASE_URL=http://localhost:4000`.
