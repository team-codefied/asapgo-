// Cuts the dashboard artwork out of the reference screenshots. Run: node scripts/admin-assets.mjs
import { createRequire } from 'node:module';
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const sharp = createRequire(join(root, 'apps/mobile/package.json'))('sharp');
const ref = (f) => join(root, 'ASAP GO Dashboard Screen', `ASAP GO ${f} Dashboard 1.png`);
const out = join(root, 'apps/admin/public/img');
mkdirSync(out, { recursive: true });
// Coordinates are measured on a 2353px-wide view of the 3000px originals.
const P = (v) => Math.round((v * 3000) / 2353);
const box = (f, n, x, y, w, h) => sharp(ref(f)).extract({ left: P(x), top: P(y), width: P(w), height: P(h) }).png().toFile(join(out, `${n}.png`));
const circle = async (f, n, cx, cy, r) => {
  const d = P(r) * 2;
  const mask = Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}"/></svg>`);
  await sharp(ref(f)).extract({ left: P(cx) - d / 2, top: P(cy) - d / 2, width: d, height: d }).composite([{ input: mask, blend: 'dest-in' }]).png().toFile(join(out, `${n}.png`));
};

await box('Analytics', 'sidebar-car', 0, 930, 340, 480);
await box('Promotions', 'gift', 1930, 416, 370, 280);
for (const [i, y] of [692, 779, 866, 953, 1038, 1123, 1209, 1295].entries()) await circle('Customer Management', `cus-${i}`, 496, y, 32);
for (const [i, y] of [641, 729, 820, 912, 1000, 1086, 1175, 1265].entries()) await circle('Driver Management', `drv-${i}`, 481, y, 33);
for (const f of readdirSync(join(root, 'apps/mobile/public/img'))) if (/^(logo|car-|svc-|offer-)/.test(f)) copyFileSync(join(root, 'apps/mobile/public/img', f), join(out, f));
console.log('Dashboard assets written');
