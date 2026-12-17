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
for (const [i, y] of [692, 779, 866, 953, 1038, 1123, 1209, 1295].entries()) await circle('Customer Management', `cus-${i}`, 496, y, 32);
for (const [i, y] of [641, 729, 820, 912, 1000, 1086, 1175, 1265].entries()) await circle('Driver Management', `drv-${i}`, 481, y, 33);
for (const f of readdirSync(join(root, 'apps/mobile/public/img'))) if (f === 'logo.png') copyFileSync(join(root, 'apps/mobile/public/img', f), join(out, f));
console.log('Dashboard assets written');

/* ---- sharp copies for the screens redrawn from the designs. Coordinates are in the 1500x1000 design, cut from the 3000x2000 originals. ---- */
const refName = { bk: 'Booking Management', drv: 'Driver Management', cus: 'Customer Management', svc: 'Services & Pricing', pay: 'Payments', promo: 'Promotions', rep: 'Analytics' };
const src = (k) => join(root, 'ASAP GO Dashboard Screen', `ASAP GO ${refName[k]} Dashboard 1.png`);
const rect = (k, n, x, y, w, h) => sharp(src(k)).extract({ left: x * 2, top: y * 2, width: w * 2, height: h * 2 }).webp({ quality: 92 }).toFile(join(out, `${n}.webp`));
const face = async (k, n, cx, cy, r) => {
  const d = r * 4;
  const mask = Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${d / 2}" cy="${d / 2}" r="${d / 2}"/></svg>`);
  await sharp(src(k)).extract({ left: Math.round((cx - r) * 2), top: Math.round((cy - r) * 2), width: d, height: d }).composite([{ input: mask, blend: 'dest-in' }]).webp({ quality: 92 }).toFile(join(out, `${n}.webp`));
};
const rows = (a, b, n) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
for (const [i, y] of [441, 497, 552, 607, 662, 717, 771, 826].entries()) await face('cus', `f-cus-${i}`, 316, y, 21);
await face('cus', 'f-cus-big', 1182, 280, 40);
for (const [i, y] of [408, 465, 522, 580, 636, 691, 748, 806].entries()) {
  await face('drv', `f-drv-${i}`, 305, y - 2, 19);
  await rect('drv', `f-veh-${i}`, 612, y - 20, 76, 40);
}
await face('drv', 'f-drv-big', 1187, 153, 37);
await rect('drv', 'f-drv-map', 1142, 600, 344, 148);
await rect('drv', 'f-drv-job', 1156, 466, 76, 68);
for (const [i, y] of [296, 403, 510, 617, 723, 830].entries()) await rect('svc', `f-svc-${i}`, 255, y, 125, 88);
await rect('svc', 'f-svc-big', 828, 284, 161, 164);
for (const [i, y] of [323, 381, 439, 497, 555].entries()) await rect('promo', `f-promo-${i}`, 254, y - 25, 62, 50);
await rect('promo', 'f-gift', 1228, 262, 243, 184);
for (const [i, y] of [741, 784, 826, 869].entries()) await face('promo', `f-ref-${i}`, 930, y, 20);
for (const [i, y] of [596, 645, 695].entries()) await face('rep', `f-top-${i}`, 1140, y, 21);
console.log('Design-resolution assets written');
