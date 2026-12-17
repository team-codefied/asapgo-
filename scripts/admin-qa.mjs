// Captures the built dashboard beside its design: left is the design, right is the app.
// Build first: pnpm --filter @asapgo/admin build. No server is started.
// Run: node scripts/admin-qa.mjs [bookings customers drivers services payments promotions reports]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const require = createRequire(join(root, 'apps/mobile/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const SCREENS = {
  bookings: 'Booking Management', customers: 'Customer Management', drivers: 'Driver Management', services: 'Services & Pricing',
  payments: 'Payments', promotions: 'Promotions', reports: 'Analytics',
};
const want = process.argv.slice(2);
const out = join(root, 'docs/visual-qa');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1500, height: 1000 } });
await context.route('https://app.test/**', (route) => {
  const path = new URL(route.request().url()).pathname;
  const file = join(root, 'apps/admin/dist', path === '/' ? 'index.html' : decodeURIComponent(path));
  return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? 'application/octet-stream' }) : route.fulfill({ status: 404 });
});
const page = await context.newPage();
page.on('pageerror', (e) => console.log('page error:', e.message));
await page.goto('https://app.test/');
await page.fill('input[type=password]', 'AsapGo#Dev1');
await page.getByRole('button', { name: 'Sign in' }).click();
await page.getByRole('heading', { name: 'Dashboard' }).waitFor();

for (const [name, ref] of Object.entries(SCREENS)) {
  if (want.length && !want.includes(name)) continue;
  await page.goto(`https://app.test/#/${name}`);
  await page.waitForTimeout(1200);
  const shot = await page.screenshot();
  await sharp(shot).png().toFile(join(out, `admin-${name}.png`));
  const design = await sharp(join(root, 'ASAP GO Dashboard Screen', `ASAP GO ${ref} Dashboard 1.png`)).resize(1500, 1000).toBuffer();
  await sharp({ create: { width: 3020, height: 1000, channels: 3, background: '#ff00ff' } }).composite([{ input: design, left: 0, top: 0 }, { input: shot, left: 1520, top: 0 }]).png().toFile(join(out, `admin-${name}.compare.png`));
  console.log('compared', name);
}
await browser.close();
