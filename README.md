# Cognifyz-FullStack

A complete, scalable full-stack Node.js application demonstrating SSR with EJS, REST APIs, client-side interactions, MongoDB persistence, JWT authentication, optional Google OAuth, external API integration with caching, request logging, request IDs, and a Redis-backed job queue.

## Tech Stack
- Node.js, Express, EJS (SSR)
- Bootstrap 5 (UI)
- MongoDB with Mongoose
- JWT auth with bcrypt hashing
- express-validator, helmet, express-rate-limit, morgan
- Optional Google OAuth (passport + google strategy)
- External API demo (OpenWeather via Axios + NodeCache)
- Background jobs (BullMQ + Redis) and worker

## Getting Started

1) Copy environment file and configure secrets

```
cp .env.example .env
```

Fill in the values in `.env`. Minimum required for core functionality:

```
PORT=3000
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster-host>/<db>?retryWrites=true&w=majority
JWT_SECRET=<long_random_secret>
JWT_EXPIRES_IN=1d
```

Optional features:
- Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- Weather API: `WEATHER_API_KEY`
- Redis (jobs): `REDIS_URL=redis://localhost:6379`

2) Install dependencies

```
npm install
```

3) Run the server (nodemon)

```
npm run dev
```

The app will be available at:

```
http://localhost:3000
```

## Features Overview

- SSR pages with form validation, response pages, and error/404 templates.
- API Demo with Fetch-based CRUD, loading/error states, and inline editing.
- JWT authentication (register/login) and automatic token use in requests.
- MongoDB-backed persistence for contact data.
- Optional Google OAuth to issue JWT after successful login.
- External API example: `/api/weather?city=City`.
- Request logging and request IDs for correlation (X-Request-Id).
- Background jobs: POST `/api/jobs/welcome` (requires JWT).

## Scripts
- `npm run dev` – Start dev server with nodemon
- `npm start` – Start server with Node

## Production Notes
- Never commit `.env`. This repo ignores it via `.gitignore`.
- Use strong `JWT_SECRET` and restrict MongoDB network access.
- Consider enabling HTTPS and a reverse proxy (e.g., Nginx) in production.
