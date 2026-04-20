# Roots Learning App

Production-grade monorepo for **Roots Learning App** (Flutter + Firebase + AI).

## Structure

- `mobile/` Flutter app (Android-first), Riverpod, Clean Architecture, Feature-first
- `functions/` Firebase Cloud Functions (Node.js/TypeScript) with OpenAI proxy + AI safety
- `admin/` React admin dashboard for content management + moderation
- `infra/` Firestore rules, indexes, architecture docs, rules tests

## Core Security Guarantees

- OpenAI API key exists only in Cloud Functions runtime config/secrets
- Flutter never calls OpenAI directly
- Strict Firestore role-based rules
- Input validation + rate limiting + output filtering on AI endpoints
- Parent-child data isolation by `parent_id`
- Premium entitlements granted only after server-side Play verification

## Quick Start

1. Mobile
   - `cd mobile`
   - `flutter pub get`
   - Configure Firebase + run app

2. Functions
   - `cd functions`
   - `npm install`
   - `npm run build`
   - `npm run test`

3. Admin
   - `cd admin`
   - `cp .env.example .env` and fill Firebase web config
   - `npm install`
   - `npm run dev`

4. Infra
   - Deploy rules/indexes:
   - `firebase deploy --only firestore:rules,firestore:indexes`
   - Run rules tests:
   - `npm --prefix infra install`
   - `npm --prefix infra run test:safe`

## Required Environment Variables

### Functions

- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default: `gpt-4.1-mini`)
- `AI_DAILY_LIMIT` (default: `20`)
- `GOOGLE_SERVICE_ACCOUNT_JSON`
- `PLAY_ALLOWED_PRODUCT_IDS`

### Admin

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

## CI

GitHub Actions workflow is included at `.github/workflows/ci.yml` with jobs for:
- Flutter analyze + tests
- Functions build + unit tests
- Admin build
- Firestore rules safe test runner

## QA

- End-to-end checklist: `docs/E2E_CHECKLIST.md`
