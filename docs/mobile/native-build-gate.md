# Mobile Android & iOS Build Path

- **EAS Profiles**: Configured in `apps/mobile/eas.json` (`development`, `preview`, `production`).
- **CI Verification**: `Mobile App Checks` in `.github/workflows/ci.yml` runs ESLint, TypeScript (`tsc --noEmit`), Jest + React Native Testing Library, and `expo config --type public --json`.
- **Native Binary Gate**: Compiling signed Android (`.aab`/`.apk`) and iOS (`.ipa`) binaries requires EAS Build credentials or dedicated Android SDK / macOS Xcode runners and is not claimed as complete without an executed native build.
