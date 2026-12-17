# Setup

## Requirements

- Node 24, pnpm 12
- Android: JDK 21 and the Android SDK (platform 37)
- iOS: macOS with Xcode and an Apple Developer account

## Run

```powershell
pnpm install
```

```powershell
pnpm dev:mobile
```

The phone app is at http://localhost:4321.

```powershell
pnpm dev:admin
```

The dashboard is at http://localhost:4330. The first load in development takes a while.

## Sign-ins (alpha test accounts)

Every account uses the password `AsapGo#Dev1`.

| Where | Role | Email |
|---|---|---|
| Phone app | Customer | daniel.carter@asapgo.test |
| Phone app | Driver | david@asapgo.test, john@asapgo.test, michael@asapgo.test |
| Dashboard | Super Admin | admin@asapgo.test |

The phone app's sign-in screen has **Demo customer** and **Demo driver** buttons.
The dashboard sign-in is a front door for the demo only; it does not protect data.

## Static preview

Nothing is saved or changed. Actions such as adding, editing, paying out, chatting or reviewing show a notice saying so. The booking screens click through to one sample booking, whatever was chosen. On the dashboard, tabs, filters, search, paging and export still work, because they only change what is shown.

## Android

```powershell
pnpm --filter @asapgo/mobile sync
```

Create `apps/mobile/android/local.properties` with `sdk.dir=<path to Android SDK>`, then from `apps/mobile/android`:

```powershell
.\gradlew.bat assembleDebug
```

The APK is written to `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`.

This is a debug build for testing. A signed release needs a keystore you keep safe.

## iOS

`apps/mobile/ios` was generated on Windows and has **not been compiled**. On a Mac:

```bash
pnpm install && pnpm --filter @asapgo/mobile sync && pnpm --filter @asapgo/mobile exec cap open ios
```

## Checks

```powershell
pnpm typecheck
```

To click through both apps, build them (`pnpm --filter @asapgo/mobile build` and `pnpm --filter @asapgo/admin build`), then:

```powershell
node scripts/e2e.mjs
```

For screenshots beside the designs, build the phone app and run `node scripts/visual-qa.mjs`, or build the dashboard and run `node scripts/admin-qa.mjs`. Both write to `docs/visual-qa`.
