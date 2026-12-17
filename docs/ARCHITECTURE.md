# Architecture

pnpm workspace, TypeScript strict, Astro + SolidJS + Tailwind.

| Folder | Contents |
|---|---|
| `apps/mobile` | Phone app, packaged with Capacitor |
| `apps/admin` | Admin dashboard (web) |
| `packages/shared` | Types, validation and the sample data (`@asapgo/shared/demo`) |

## Where the content comes from

Both apps are static: no server, database or saved changes.

- Phone app: screens call `api(path, body, method)`, answered by `apps/mobile/src/lib/local.ts` from fixed sample content. Only the signed-in test account is remembered.
- Dashboard: fixed generated records in `apps/admin/src/lib/store.ts`.

## What a real release would need

A server and database shared by both apps, real authentication, a payment provider, push notifications and real driver locations. Earlier versions are kept in `archive/`: `functional-alpha-before-static.tar.gz` (works on the device, saves changes) and `full-stack-before-standalone.tar.gz` (with a server).
