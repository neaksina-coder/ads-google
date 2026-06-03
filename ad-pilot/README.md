# AdsFlow

Clean project layout for the Google Ads application.

## Structure

- `backend` - Express, TypeScript, MongoDB, Google OAuth, Google Ads API routes.
- `frontend` - Vite, React, TypeScript, Tailwind UI.
- `docs` - Screenshots and documentation assets.

## Setup

Install dependencies separately in each app:

```bash
corepack pnpm --dir backend install
corepack pnpm --dir frontend install
```

Copy the environment examples and fill in real values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

For local testing, keep the dev-login flags on:

```bash
# backend/.env
ENABLE_DEV_LOGIN=true
GOOGLE_ADS_TEST_MODE=true

# frontend/.env
VITE_ENABLE_DEV_LOGIN=true
```

## Development

Run the backend:

```bash
corepack pnpm backend:dev
```

Run the frontend:

```bash
corepack pnpm frontend:dev
```

By default, the backend uses port `5000` and the frontend proxies API requests to `http://localhost:5000`.

# Open `http://localhost:5173/login` to test sign-in. Use the local dev login button for the fastest end-to-end check, or Google OAuth if your OAuth client and redirect URI are configured.

## Build

```bash
corepack pnpm backend:build
corepack pnpm frontend:build
```
