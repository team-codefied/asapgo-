// Screenshots every screen and composes "reference | actual" pairs.
// Build first: pnpm --filter @asapgo/mobile build. No server is started.
// Run: node scripts/visual-qa.mjs [screen ...]
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const root = join(import.meta.dirname, '..');
const need = createRequire(join(root, 'apps/mobile/package.json'));
const sharp = need('sharp');
const { chromium } = need('playwright');

const APP = 'https://app.test';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2' };
const PASSWORD = 'AsapGo#Dev1';
const out = join(root, 'docs/visual-qa');
mkdirSync(out, { recursive: true });

const REF = 'ASAP GO Mobile Apps Screens';
const want = process.argv.slice(2);
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 780, height: 1785 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const problems = [];
page.on('pageerror', (e) => problems.push(e.message));
page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));

await context.route(APP + '/**', (route) => {
  const path = new URL(route.request().url()).pathname;
  const file = join(root, 'apps/mobile/dist', path === '/' ? 'index.html' : decodeURIComponent(path));
  return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] }) : route.fulfill({ status: 404 });
});
await page.goto(APP + '/#/auth');
await page.getByRole('button', { name: 'Demo customer' }).click();
await page.getByRole('button', { name: 'Sign in', exact: true }).click();
await page.waitForURL(/#\/home/);

async function shot(name, ref, route, prep) {
  if (want.length && !want.includes(name)) return;
  if (route) {
    await page.goto(`${APP}/?qa#${route}`);
    await page.reload();
  }
  await prep?.();
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(900);
  const actual = await page.screenshot();
  await sharp(actual).toFile(join(out, `${name}.png`));
  if (!ref) return console.log('captured', name);
  const reference = await sharp(join(root, REF, ref)).extract({ left: 36, top: 30, width: 780, height: 1785 }).toBuffer();
  await sharp({ create: { width: 1580, height: 1785, channels: 3, background: '#00ff66' } })
    .composite([{ input: reference, left: 0, top: 0 }, { input: actual, left: 800, top: 0 }]).png().toFile(join(out, `${name}.compare.png`));
  console.log('compared', name);
}

const draft = (d) => page.evaluate((v) => sessionStorage.setItem('asapgo.draft', JSON.stringify(v)), d);
const choice = { serviceId: 'premium-detail', addonIds: [], vehicleId: 'veh-0', addressId: 'addr-home', promoCode: 'ASAP10' };
const future = new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10);
const slot = () => page.getByRole('button', { name: '02:00 PM' }).click({ timeout: 4000 });
await draft({ ...choice, date: future, startMin: 840 });
await shot('home', 'ASAP GO Premium Car Wash App 1.png', '/home');
await shot('services', 'Sleek Red-Accent Car Wash Services App 1.png', '/services');
await shot('vehicles', 'ASAP GO Vehicle Selection 1.png', '/vehicles?book=1');
await shot('location', 'ASAP GO London Car Wash Booking 1.png', '/location', slot);
await shot('datetime', 'ASAP GO Date & Time Selection 1.png', '/datetime', slot);
await shot('checkout', 'ASAP GO Payment Checkout 1.png', '/checkout');
await shot('confirmed', 'ASAP GO Booking Confirmed 1.png', '/confirmed/bk-live');
await shot('tracking', 'Live Provider Tracking in London 1.png', '/tracking/bk-live');
await shot('updates', 'ASAP GO Service Updates Timeline 1.png', '/updates/bk-live');
await shot('chat', 'ASAP GO Premium Detail Chat 1.png', '/chat/bk-live', () => page.evaluate(() => window.scrollTo(0, 0)));
await shot('history', 'ASAP GO Booking History Dashboard 1.png', '/bookings');
await shot('offers', 'ASAP GO Premium Offers Dashboard 1.png', '/offers');
await shot('review', 'ASAP GO Premium Service Review 1.png', '/review/bk-live');
await shot('profile', 'ASAP GO Profile Settings Dashboard 1.png', '/profile');
await shot('referral', 'ASAP GO Referral Rewards Screen 1.png', '/referral');

if (!want.length || want.includes('splash')) await shot('splash', 'Cinematic ASAP GO Car Wash Splash Screen 1.png', '/splash');

await browser.close();
if (problems.length) console.log('PAGE ERRORS:\n' + [...new Set(problems)].slice(0, 20).join('\n'));
