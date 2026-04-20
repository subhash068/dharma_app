# Cloud Functions

Secure API layer between app and OpenAI.

## Endpoints

- `aiAssist` (callable): `story | simplify | quiz | moral | translate`
- `moderateContent` (callable): approve/reject moderation queue items (admin only)
- `verifyPlayPurchase` (callable): verifies Google Play purchase token before premium unlock
- `registerDeviceToken` (callable)
- `sendDailyReminder` (callable, admin only)

## Controls

- Auth required
- zod validation
- Per-user daily AI limit
- Prompt hashing and cache (`ai_cache`)
- Output sanitization + fallback responses
- Admin role checks on sensitive operations

## Play Billing Verification

`verifyPlayPurchase` requires:

- `GOOGLE_SERVICE_ACCOUNT_JSON`
- `PLAY_ALLOWED_PRODUCT_IDS` (comma-separated)

Flow:

1. Mobile receives Play purchase token from Billing SDK
2. Mobile calls callable `verifyPlayPurchase`
3. Function validates token with Google Play API
4. Function updates `users/{uid}.is_premium=true` on success

## Test Architecture

- Business handlers are extracted into `src/handlers.ts` with dependency injection
- Unit tests mock Firestore/OpenAI dependencies for deterministic test coverage
- Includes auth/invalid payload/rate-limit edge cases

## Local run

1. `npm install`
2. `npm run build`
3. `firebase emulators:start --only functions,firestore,auth`
4. `npm run test`
