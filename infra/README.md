# Infra Tests

Run Firestore security rules tests with emulator.

## Local

1. `npm --prefix infra install`
2. Preferred (safe preflight + graceful skip when environment is missing prerequisites):
   - `npm --prefix infra run test:safe`
3. Strict emulator invocation:
   - `firebase emulators:exec --only firestore "npm --prefix infra test"`

## Safe Runner Checks

The safe runner validates before launching emulator tests:

- Java 21+ available (or local `.tools/java-21`)
- Minimum free disk headroom
- Basic loopback connectivity
- `firebase` CLI or `npx` availability

If checks fail, it exits successfully with `[rules:test:skip] ...` and reason text.
