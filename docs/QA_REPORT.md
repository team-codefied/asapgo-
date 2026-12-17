# What was checked (16 December 2026)

## Passed

- `pnpm typecheck` for all three packages; both apps build.
- `node scripts/e2e.mjs` on the built apps: test sign-in and wrong password, phone screens and images, booking click-through, driver screens, every dashboard page, and actions leaving the content unchanged.
- Phone screens captured beside their designs (`docs/visual-qa`).
- The APK installed on an Android 16 emulator: it opens, the demo customer signs in and the service images show.

## Dashboard screens

The seven dashboard screens with a design (Bookings, Customers, Drivers, Services, Payments, Promotions, Reports) show exactly the content, numbers and images of the designs, with photos cut from the 3000px originals. Screens are loaded when first opened and fetched in the background after sign-in; a first visit takes about 150-200 ms and later ones about 60 ms.

## Known differences

- The designs disagree with themselves in places, and the dashboard follows each design as drawn. For example the Bookings tabs add up to 34 while the total says 28, and the Customers tabs show 420 active and 38 inactive of 458. Filtering shows the rows that exist (10 on page one, repeated on later pages).
- Only James Carter, Customer 1 and Driver 1 have full detail panels in the designs; selecting another row fills the same panel from that row.
- The Drivers/Customers switch sits in the header, because the designs do not show how to move between the two. from the designs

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
