# E2E Checklist

Use this checklist for manual smoke validation across mobile, functions, and admin.

## Preconditions

- Firebase project configured
- Android app configured with `google-services.json` and valid `firebase_options.dart`
- Play billing product exists (matches `PLAY_PREMIUM_PRODUCT_ID`)
- Cloud Functions deployed with:
  - `OPENAI_API_KEY`
  - `GOOGLE_SERVICE_ACCOUNT_JSON`
  - `PLAY_ALLOWED_PRODUCT_IDS`

## Scenario 1: Parent Auth and Onboarding

1. Launch mobile app
2. Sign in with Google
3. Confirm `users/{uid}` is created with role `parent`
4. Complete onboarding language selection
5. Confirm `onboarding_complete=true` and `preferred_language` saved

## Scenario 2: Story Consumption and Premium Gate

1. Open Stories screen
2. Tap "Explain like I'm 6" while on free plan
3. Verify premium-required message appears
4. Tap Upgrade from Parent Dashboard
5. Complete purchase flow
6. Verify `verifyPlayPurchase` callable succeeds
7. Confirm `users/{uid}.is_premium=true`
8. Retry "Explain like I'm 6" and verify AI response returns

## Scenario 3: Admin Content Workflow

1. Sign in to admin dashboard with admin user
2. Create Story metadata/content with required fields
3. Verify validation errors appear on missing fields
4. Add/remove tags as chips
5. Use preview mode and verify summary/moral/content rendering
6. Save and verify dual write in `stories_metadata` and `stories_content`

## Scenario 4: Moderation

1. Insert pending item in `moderation_queue`
2. Approve item in admin moderation queue
3. Verify target collection updated
4. Verify moderation status updated in queue item
5. Verify `audit_logs` entry created

## Scenario 5: Safety and Limits

1. Trigger `aiAssist` repeatedly until daily limit
2. Verify resource exhausted error after limit
3. Submit invalid moderation payload
4. Verify `invalid-argument` response

## Pass Criteria

- No auth bypasses
- Premium features only available after verified purchase
- AI endpoints reachable only via Functions
- Admin CRUD and moderation produce audit logs
