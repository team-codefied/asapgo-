# What was checked (16 December 2026)

## Passed

- `pnpm typecheck` for all three packages; both apps build.
- `node scripts/e2e.mjs` on the built apps: test sign-in and wrong password, phone screens and images, booking click-through, driver screens, every dashboard page, and actions leaving the content unchanged.
- Phone screens captured beside their designs (`docs/visual-qa`).
- The APK installed on an Android 16 emulator: it opens, the demo customer signs in and the service images show.

## Known differences from the designs

- Figures, dates and names come from sample data.
- Prices are in pounds; some phone designs show dollars.
- Maps are OpenStreetMap, not the style in the designs.
- There were no designs for the dashboard's home, Live Tracking or Settings pages.
- "Bookings from Offers" on the dashboard is an estimate from sample data.
- The tracking route, distance and arrival time are fixed examples.

## Not checked

- iOS has not been compiled.
- The dashboard has not been tried on narrow screens; it is designed for a desktop.
- No signed release build.
