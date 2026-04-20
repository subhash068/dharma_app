# Mobile App (Flutter)

## Architecture

- `lib/src/core`: config, router, theme, firebase providers
- `lib/src/features/*`: feature-first modules
- Riverpod for state management
- Repository interfaces in `domain`, Firebase impl in `data`

## Included modules

- Auth:
  - Email/password sign-in
  - Google Sign-In
  - Parent profile auto-provisioning in `users/{uid}`
- Parent onboarding flow (`/onboarding`) with language preference
- Child profiles
- Stories + AI simplify action via callable function
- Premium gate for AI explain feature
- Play Billing scaffold with server-side verification call
- Daily rituals
- Festivals
- Parent dashboard

## Offline support

- Firestore offline persistence enabled
- Hive box `roots_cache` initialized

## Run

1. `flutter pub get`
2. Add Android Firebase config file:
   - `android/app/google-services.json`
3. Supply Firebase options (either):
   - Generate `lib/firebase_options.dart` via FlutterFire CLI, or
   - Use provided template and pass `--dart-define` values for Firebase keys
4. Run app:
   - `flutter run`

## Premium/Billing Defines

- `PLAY_PREMIUM_PRODUCT_ID`
- `PLAY_PACKAGE_NAME`

## Tests

- `flutter test`

## Notes

For production billing, keep purchase verification in Cloud Functions only and never grant premium directly from client state.
