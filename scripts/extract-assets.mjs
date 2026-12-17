// Cuts the app artwork out of the reference screenshots (852x1846 mockups).
// Run: node scripts/extract-assets.mjs
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const sharp = createRequire(join(root, 'apps/mobile/package.json'))('sharp');
const refs = join(root, 'ASAP GO Mobile Apps Screens');
const out = join(root, 'apps/mobile/public/img');
const native = join(root, 'apps/mobile/assets');
mkdirSync(out, { recursive: true });
mkdirSync(native, { recursive: true });

const R = {
  splash: 'Cinematic ASAP GO Car Wash Splash Screen 1.png', home: 'ASAP GO Premium Car Wash App 1.png',
  services: 'Sleek Red-Accent Car Wash Services App 1.png', vehicle: 'ASAP GO Vehicle Selection 1.png',
  location: 'ASAP GO London Car Wash Booking 1.png', datetime: 'ASAP GO Date & Time Selection 1.png',
  confirmed: 'ASAP GO Booking Confirmed 1.png', history: 'ASAP GO Booking History Dashboard 1.png',
  tracking: 'Live Provider Tracking in London 1.png', updates: 'ASAP GO Service Updates Timeline 1.png',
  offers: 'ASAP GO Premium Offers Dashboard 1.png', profile: 'ASAP GO Profile Settings Dashboard 1.png',
  referral: 'ASAP GO Referral Rewards Screen 1.png',
};

async function raw(ref) {
  const { data, info } = await sharp(join(refs, R[ref])).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}
const img = (s) => sharp(s.data, { raw: { width: s.w, height: s.h, channels: 4 } });
/** Paint over overlaid UI by interpolating between the rows (or columns) just outside the box. */
function inpaint(s, [x1, y1, x2, y2], dir = 'v') {
  const px = (x, y) => (y * s.w + x) * 4;
  for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
    const t = dir === 'v' ? (y - y1 + 1) / (y2 - y1 + 1) : (x - x1 + 1) / (x2 - x1 + 1);
    const a = dir === 'v' ? px(x, y1 - 1) : px(x1 - 1, y);
    const b = dir === 'v' ? px(x, y2) : px(x2, y);
    for (let c = 0; c < 3; c++) s.data[px(x, y) + c] = Math.round(s.data[a + c] * (1 - t) + s.data[b + c] * t);
  }
}
const crop = async (ref, name, [x1, y1, x2, y2], patches = []) => {
  const s = await raw(ref);
  for (const [box, dir] of patches) inpaint(s, box, dir);
  await img(s).extract({ left: x1, top: y1, width: x2 - x1, height: y2 - y1 }).png({ compressionLevel: 9 }).toFile(join(out, `${name}.png`));
};
const circle = async (ref, name, cx, cy, r) => {
  const d = r * 2;
  const mask = Buffer.from(`<svg width="${d}" height="${d}"><circle cx="${r}" cy="${r}" r="${r}"/></svg>`);
  await sharp(join(refs, R[ref])).extract({ left: cx - r, top: cy - r, width: d, height: d })
    .composite([{ input: mask, blend: 'dest-in' }]).png().toFile(join(out, `${name}.png`));
};

// Splash artwork without the mocked status bar, spinner, caption and home indicator.
await crop('splash', 'splash', [36, 30, 816, 1815], [
  [[100, 62, 790, 132], 'v'], [[290, 40, 560, 135], 'h'], [[270, 1490, 580, 1625], 'v'], [[270, 1760, 590, 1790], 'v'],
]);
// Clear the phone bezel that the screenshot draws around its corners.
{
  const file = join(out, 'splash.png');
  const { width, height } = await sharp(file).metadata();
  const frame = Buffer.from(`<svg width="${width}" height="${height}"><defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter><mask id="m"><rect width="100%" height="100%" fill="#fff"/><rect x="16" y="16" width="${width - 32}" height="${height - 32}" rx="118" fill="#000" filter="url(#b)"/></mask></defs><rect width="100%" height="100%" fill="#08090b" mask="url(#m)"/></svg>`);
  const painted = await sharp(file).composite([{ input: frame }]).png().toBuffer();
  await sharp(painted).toFile(file);
}
// Logo with transparency: brightness becomes alpha against the near-black backdrop.
{
  const { data, info } = await sharp(join(refs, R.splash)).extract({ left: 140, top: 428, width: 560, height: 222 }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const a = Math.min(1, Math.max(0, (max - 55) / 150));
    if (a > 0) for (let c = 0; c < 3; c++) data[i + c] = Math.min(255, Math.round((data[i + c] - 14 * (1 - a)) / Math.max(a, max / 255)));
    data[i + 3] = Math.round(a * 255);
  }
  const logo = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();
  await sharp(logo).toFile(join(out, 'logo.png'));
  const icon = async (file, size, inner, bg) => sharp({ create: { width: size, height: size, channels: 4, background: bg } })
    .composite([{ input: await sharp(logo).resize({ width: inner }).toBuffer() }]).png().toFile(join(native, file));
  await icon('icon-only.png', 1024, 820, '#08090b');
  await icon('icon-foreground.png', 1024, 600, { r: 0, g: 0, b: 0, alpha: 0 });
  await sharp({ create: { width: 1024, height: 1024, channels: 4, background: '#08090b' } }).png().toFile(join(native, 'icon-background.png'));
  await icon('splash.png', 2732, 900, '#08090b');
  await icon('splash-dark.png', 2732, 900, '#08090b');
}

await crop('updates', 'streak-left', [42, 185, 150, 345]);
// The reference's back button overlaps the top of this crop; fade it to black (invisible under "screen" blending).
{
  const file = join(root, 'apps/mobile/public/img/streak-left.png');
  const fade = Buffer.from('<svg width="108" height="160"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0.65" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect width="108" height="70" fill="url(#f)"/></svg>');
  const cleaned = await sharp(file).composite([{ input: fade }]).png().toBuffer();
  await sharp(cleaned).toFile(file);
}
await crop('updates', 'streak-right', [680, 100, 810, 330]);
await crop('home', 'hero-home', [374, 250, 817, 712], [[[374, 316, 446, 354], 'h']]);
await crop('home', 'offer-home', [440, 1071, 793, 1319]);
await crop('vehicle', 'hero-vehicle', [150, 388, 712, 603]);
await crop('vehicle', 'car-white', [86, 634, 318, 768]);
await crop('vehicle', 'car-black', [86, 830, 318, 960]);
await crop('vehicle', 'car-silver', [84, 1016, 318, 1144]);
await crop('vehicle', 'car-blue', [86, 1201, 318, 1336]);
await crop('services', 'svc-basic', [82, 425, 307, 572]);
await crop('services', 'svc-interior', [82, 616, 307, 752]);
await crop('services', 'svc-standard', [83, 796, 307, 934]);
await crop('services', 'svc-premium', [83, 983, 308, 1123]);
await sharp(join(refs, 'ASAP GO Payment Checkout 1.png')).extract({ left: 76, top: 348, width: 230, height: 149 }).png().toFile(join(out, 'svc-premium-card.png'));
await crop('services', 'svc-shine', [82, 1169, 306, 1304]);
await crop('services', 'plans-car', [380, 1352, 794, 1591]);
await crop('history', 'svc-valet', [63, 1175, 246, 1302]);
await crop('history', 'thumb-interior', [63, 743, 246, 876]);
await crop('history', 'thumb-wheel', [63, 930, 246, 1057]);
await crop('history', 'thumb-ceramic', [63, 1349, 247, 1479]);
await crop('location', 'available-car', [574, 1390, 794, 1529]);
await crop('datetime', 'selection-car', [480, 1332, 796, 1548]);
await crop('confirmed', 'confirmed-car', [36, 1480, 817, 1808], [[[286, 1784, 568, 1801], 'v']]);
await crop('tracking', 'booking-car', [72, 1422, 244, 1524]);
await crop('updates', 'progress-1', [137, 1039, 345, 1197]);
await crop('updates', 'progress-2', [363, 1039, 572, 1197]);
await crop('updates', 'progress-3', [590, 1039, 798, 1197]);
await crop('offers', 'offer-banner', [420, 357, 805, 649]);
await crop('offers', 'offer-interior', [59, 821, 258, 966]);
await crop('offers', 'offer-paint', [59, 1013, 258, 1158]);
await crop('offers', 'offer-detail', [59, 1205, 258, 1351]);
await crop('offers', 'gift-small', [72, 1415, 240, 1574]);
await crop('referral', 'gift', [448, 362, 804, 634]);
await circle('tracking', 'avatar-david', 131, 969, 55);
await circle('profile', 'avatar-daniel', 140, 430, 72);
console.log('Assets written to apps/mobile/public/img');
