# Figma and design audit

File: ASAP GO APP Mockups, viewed in a browser without signing in.

## What the file holds

- One page ("Page 1") with 16 mobile frames and 7 dashboard frames.
- Each layer is a flat image with the same name as the PNG supplied in the project folders.
- No vector layers, text styles, colour variables, components or exportable assets.

The supplied screenshots are therefore the only source of truth. Spacing, type sizes and colours were measured from them, and artwork was cropped from them with `scripts/extract-assets.mjs`.

## Missing assets and designs

| Missing | What was done | Needed from you |
|---|---|---|
| Original logo file (SVG) | Cropped from a screen | Vector logo |
| Car, service, offer and avatar photography | Cropped from screens at screen resolution | Original, licensed images |
| Font name and files | Figtree, a close match | Confirm the typeface |
| Sign in and register screens | Composed from the design system | Designs |
| Profile subpages (edit, addresses, payments, help, about, notifications) | Composed | Designs |
| All driver screens | Composed | Designs |
| Loading, empty and error states | Composed | Designs |
| Light theme | Derived | Designs |

## Inconsistencies in the references

- Currency mixes £ and $. The app uses £ throughout.
- Home greets "James" while other screens use Daniel. The app shows the signed-in name.
- The tab bar differs between screens. All three variants are reproduced.
- Booking history shows services and prices that differ from the services screen. The app shows the real catalogue.
