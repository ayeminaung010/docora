# Docora

Online doctor consultation app for patients and doctors: doctor search, schedules, consultations, reviews, notifications and real-time chat.

| Folder | What | Stack |
|---|---|---|
| [`frontend/`](frontend) | Mobile app | Expo / React Native, NativeWind, React Query, Supabase storage |
| [`backend/`](backend) | REST API + real-time | Node.js, Express, TypeScript, MongoDB (Mongoose), Socket.IO, Firebase Admin |

Each app installs and runs on its own; there is no root `package.json`.

## Getting started

You need Node.js, a MongoDB database, and the Expo Go app (or an Android/iOS simulator).

### 1. Backend

```bash
cd backend
npm install
cp .env.Example .env   # then fill in the values
npm run dev            # http://localhost:8000/api/v1
```

`npm run db:seed` loads seed data (`script/migration.ts`).

Env vars: `PORT`, `MONGODB_URI`, `CORS_ORIGIN`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `EMAIL_USER`, `EMAIL_PASSWORD`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.Example .env   # then fill in the values
npm start              # or: npm run android / npm run ios / npm run web
```

Env vars: `DOCORA_API_URL`, `TOKEN_KEY`, `SUPABASE_PROJECT_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_BUCKET_NAME`.

Set `DOCORA_API_URL` to the backend, e.g. `http://<your-computer-LAN-IP>:8000/api/v1`. A phone can't reach `localhost` on your computer, so use your LAN IP.

**Never commit `.env` files or real keys.** Only placeholder values belong in `.env.Example`.

## Repo history

This repo merges two earlier repos with their full history, using `git subtree`:

- `frontend/` ← [eaindraysupan1005/docora](https://github.com/eaindraysupan1005/docora)
- `backend/` ← [ayeminaung010/docora_backend](https://github.com/ayeminaung010/docora_backend) (archived)

All new work happens here.
