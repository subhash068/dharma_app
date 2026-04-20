# Architecture

## Request flow

Flutter app -> Firebase Auth/Firestore/Storage -> Cloud Functions HTTPS callable -> OpenAI API

## AI controls

- Input schema validation (zod)
- Auth required
- Parent-only rate-limited access
- Prompt templates by use-case
- Output moderation/filtering
- Length and tone normalization
- Fallback content for failures
- Firestore response caching via `prompt_hash`

## Premium verification flow

Mobile Billing SDK -> Cloud Function `verifyPlayPurchase` -> Google Play Developer API -> Firestore `users/{uid}.is_premium`

Rules:

- Premium unlock only after server verification
- Client never writes premium entitlement directly

## Data model

- users
- children
- stories_metadata
- stories_content
- rituals
- festivals
- user_progress
- ai_cache

## Scalability

- Composite indexes
- Pagination and lazy loading
- Offline persistence + local cache in app
- Cache-first AI serving

## Security

- Role-based Firestore rules
- OpenAI key in function secret only
- No direct kid-auth accounts
- Parent consent and controls in UX
