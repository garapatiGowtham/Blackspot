# Deploying Blackspot to Vercel via GitHub

## What is already configured

This repository is now prepared for a single Vercel project that serves:

- the React frontend as static files
- the Express backend as a Vercel serverless API under `/api`

## Important limitation

Vercel serverless functions do not keep long-lived Socket.io connections reliably. For that reason, real-time updates are disabled in the Vercel deployment setup.

The rest of the application continues to work normally.

## Required environment variables in Vercel

### Backend/runtime

Set these in the Vercel project settings:

- `MONGODB_URI`
- `JWT_SECRET`
- `NODE_ENV=production`
- `CLIENT_URL=https://YOUR-PROJECT.vercel.app`
- `FRONTEND_URL=https://YOUR-PROJECT.vercel.app`
- `ALLOWED_ORIGINS=https://YOUR-PROJECT.vercel.app`
- `ENABLE_SOCKET_IO=false`
- `BLACKSPOT_RADIUS=500`
- `MIN_ACCIDENTS_FOR_BLACKSPOT=5`
- `BLACKSPOT_TIME_PERIOD_DAYS=365`

### Frontend/build

- `REACT_APP_API_URL=/api`
- `REACT_APP_ENABLE_SOCKET=false`

`REACT_APP_SOCKET_URL` can be left empty on Vercel.

## GitHub deployment steps

1. Create a GitHub repository.
2. Push this project to the repository.
3. In Vercel, click **Add New Project**.
4. Import the GitHub repository.
5. Keep the project root as the repository root.
6. Add the environment variables listed above.
7. Deploy.

## After deploy

- Open `/api/health` to confirm the API is live.
- Register or sign in with an existing account.
- Seed admin users before production use if your database is empty.

## Seeding users

Run the backend seed script against the same MongoDB database before first login:

- local: `npm run seed`
- or run `node backend/scripts/seedAdmin.js` in an environment that has the production `MONGODB_URI`

## Notes

- Frontend routes are handled as an SPA using `vercel.json` rewrites.
- Backend routes stay available under `/api/*`.
- MongoDB is connected lazily and reused across serverless invocations.
