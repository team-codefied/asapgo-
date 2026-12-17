// Clicks through both built apps and checks that they behave as static previews.
// Build first: pnpm --filter @asapgo/mobile build; pnpm --filter @asapgo/admin build
// Run: node scripts/e2e.mjs
// The built files are handed straight to the browser, so no server is started.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import assert from 'node:assert/strict';

const root = join(import.meta.dirname, '..');
const { chromium } = createRequire(join(root, 'apps/mobile/package.json'))('playwright');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const browser = await chromium.launch();
const errors = [];
const step = (name) => console.log('ok -', name);

async function open(app, viewport) {
  const context = await browser.newContext({ viewport });
  const dist = join(root, 'apps', app, 'dist');
  await context.route('https://app.test/**', (route) => {
    let path = decodeURIComponent(new URL(route.request().url()).pathname);
    if (path === '/') path = '/index.html';
    const file = join(dist, path);
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? 'application/octet-stream' }) : route.fulfill({ status: 404 });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(`${app}: ${e.message}`));
  page.on('dialog', (d) => d.accept());
  return page;
}
const imagesLoaded = async (page) => {
  await page.waitForTimeout(500);
  const broken = await page.evaluate(() => [...document.images].filter((i) => !i.src.includes('tile') && i.complete && !i.naturalWidth).map((i) => i.getAttribute('src')));
  assert.deepEqual(broken, [], `broken images on ${page.url()}`);
};

/* ---------- phone app ---------- */
{
  const page = await open('mobile', { width: 390, height: 844 });
  const button = (name) => page.getByRole('button', { name });
  const go = async (hash) => { await page.goto(`https://app.test/#${hash}`); await imagesLoaded(page); };
  const notice = () => page.getByText('This is a static preview').first().waitFor();

  await go('/auth');
  await page.fill('input[type=email]', 'daniel.carter@asapgo.test');
  await page.fill('input[type=password]', 'wrong-password');
  await button('Sign in').click();
  await page.getByText('Email or password is incorrect').waitFor();
  await page.fill('input[type=password]', 'AsapGo#Dev1');
  await button('Sign in').click();
  await page.waitForURL(/#\/home/);
  assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), '50px');
  step('phone: test sign-in works and a wrong password is refused');

  for (const path of ['/home', '/services', '/vehicles', '/bookings', '/offers', '/profile', '/referral', '/messages', '/confirmed/bk-live', '/tracking/bk-live', '/updates/bk-live', '/chat/bk-live', '/review/bk-live']) await go(path);
  step('phone: every customer screen opens with its images');

  await go('/services');
  await button(/Premium Detail/).first().click();
  await button(/Book this service/).click();
  await button(/^Continue/).click();
  await page.waitForURL(/#\/location/);
  await go('/datetime');
  const free = page.locator('button:enabled', { hasText: /^\s*\d{1,2}:\d{2} [AP]M\s*$/ });
  for (let day = new Date().getDate() + 1; !(await free.first().isVisible().catch(() => false)); day++) {
    await page.locator('button:enabled', { hasText: new RegExp(`^\\s*${day}\\s*$`) }).first().click();
    await page.waitForTimeout(300);
  }
  await free.first().click();
  await button(/^Continue/).click();
  await page.waitForURL(/#\/(location|checkout)/);
  if (page.url().includes('location')) await button(/Continue to Booking/).click();
  await button(/Securely/).click();
  await button('Approve payment').click();
  await page.waitForURL(/#\/confirmed\/bk-live/);
  step('phone: the booking screens click through to the sample confirmation');

  await go('/chat/bk-live');
  const box = page.locator('input[placeholder^="Type a message"]');
  await box.fill('Hello there');
  await box.press('Enter');
  await notice();
  assert.equal(await page.getByText('Hello there', { exact: true }).count(), 0);
  await go('/profile');
  await button('Light').click();
  await notice();
  step('phone: actions explain that nothing is changed, and nothing is');

  await page.evaluate(() => localStorage.clear());
  await page.goto('https://app.test/#/auth');
  await page.reload();
  await button('Demo driver').click();
  assert.equal(await page.inputValue('input[type=email]'), 'david@asapgo.test');
  assert.equal(page.url().includes('driver'), false);
  await button('Sign in').click();
  await page.waitForURL(/#\/driver/);
  await go('/driver/job/bk-live');
  await page.locator('button.mt-30').click();
  await notice();
  await go('/driver/earnings');
  step('phone: driver screens open and their actions are inert');
}

/* ---------- dashboard ---------- */
{
  const page = await open('admin', { width: 1500, height: 1000 });
  await page.goto('https://app.test/');
  await page.fill('input[type=password]', 'AsapGo#Dev1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
  step('dashboard: test sign-in works');

  const actions = {
    '': [], tracking: [], settings: ['Mark resolved'], reports: [],
    bookings: ['New Booking', 'Assign'], customers: ['Add Customer'], drivers: ['Add Driver'],
    services: ['Add New Service', 'Save Changes', 'Add Package'], payments: ['Process Payouts →', 'Refund'], promotions: ['Create Promotion', 'Save referral settings'],
  };
  for (const [path, names] of Object.entries(actions)) {
    await page.goto(`https://app.test/#/${path}`);
    await imagesLoaded(page);
    const before = await page.locator('main').innerText();
    for (const name of names) {
      await page.getByRole('button', { name, exact: true }).first().click();
      await page.getByRole('status').filter({ hasText: 'static preview' }).waitFor();
    }
    assert.equal(await page.getByRole('dialog').count(), 0);
    if (names.length) assert.equal(await page.locator('main').innerText(), before, `${path} changed`);
  }
  step('dashboard: every page opens and no action changes anything');
}

assert.deepEqual(errors, []);
await browser.close();
console.log('All checks passed');
