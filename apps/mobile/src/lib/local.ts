/**
 * The alpha is a static preview: every screen shows the same built-in sample content and nothing is saved or changed.
 * Signing in with a test account is the only thing the app remembers.
 */
import { BREAK, PERIODS, SLOT_STEP_MIN, loginSchema, londonToUtc } from '@asapgo/shared';
import { DEMO_PASSWORD, REFERRAL_FRIEND_PERCENT, REFERRAL_REWARD_PENCE, demoData, type DBooking, type DUser } from '@asapgo/shared/demo';

export class HttpError extends Error { constructor(public status: number, message: string) { super(message); } }
const fail = (status: number, message: string): never => { throw new HttpError(status, message); };
const STATIC = 'This is a static preview, so nothing is saved or changed.';
const SESSION = 'asapgo.session';

/** The booking that the confirmation, tracking, updates and chat screens show. */
function sample() {
  const now = Date.now();
  const data = demoData(now);
  const iso = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString();
  const photos = ['/img/progress-1.png', '/img/progress-2.png', '/img/progress-3.png'];
  const booking: DBooking = {
    ...data.bookings[0]!, id: 'bk-live', reference: 'ASG-4600', status: 'IN_PROGRESS', startAt: iso(30), createdAt: iso(120),
    subtotalPence: 4000, discountPence: 400, totalPence: 3600, review: null,
    items: [{ id: 'it-live', kind: 'service', name: 'Premium Detail', serviceId: 'premium-detail', pricePence: 4000 }],
    history: ([['CONFIRMED', 75], ['ASSIGNED', 72], ['ON_THE_WAY', 55], ['IN_PROGRESS', 30]] as const)
      .map(([status, ago]) => ({ id: `h-${status}`, status, note: null, photos: status === 'IN_PROGRESS' ? photos : [], createdAt: iso(ago) })),
    payments: [{ id: 'pay-live', method: 'card', status: 'SUCCEEDED', amountPence: 3600, createdAt: iso(120), idempotencyKey: 'sample' }],
  };
  // It stands in for the oldest sample booking, so the totals match the designs.
  data.bookings[data.bookings.length - 1] = booking;
  // The designs' history has two upcoming bookings besides the finished ones.
  data.bookings[5] = { ...data.bookings[5]!, status: 'COMPLETED', startAt: iso(21 * 24 * 60) };
  const thread: [string, string, string[]?][] = [
    ['david', 'Hi Daniel! 👋\nI’ve started the premium detailing service for your Audi. I’ll keep you updated with progress.'],
    ['daniel', 'That’s great, thanks! Can you share a quick update and a photo?'],
    ['david', 'Sure! Here’s the current progress. ✅ The exterior wash and polish are complete, and I’m now working on the interior cleaning.'],
    ['david', '', photos],
    ['daniel', 'Looks excellent!\nPlease proceed with the final touches.'],
    ['david', 'Will do! I’ll notify you once the service is completed. 👍'],
  ];
  data.messages = thread.map(([senderId, body, images = []], i) => ({ id: `msg-${i}`, bookingId: booking.id, senderId, body, images, readAt: iso(1), createdAt: iso(25 - i * 3) }));
  return data;
}
const db = sample();

export async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  // A copy, so that no screen can alter the sample content.
  return structuredClone(await handle(method, path, body)) as T;
}

async function handle(method: string, path: string, body: unknown): Promise<unknown> {
  const url = new URL(path, 'http://app');
  const [root = '', id = '', action = ''] = url.pathname.split('/').filter(Boolean);
  const is = (m: string, r: string) => method === m && url.pathname === r;
  const userById = (userId: string) => db.users.find((u) => u.id === userId)!;

  const driverView = (driverId: string | null) => {
    const d = db.drivers.find((x) => x.id === driverId);
    if (!d) return null;
    const u = userById(d.userId);
    return { id: d.id, userId: u.id, name: u.name, phone: u.phone, avatarUrl: u.avatarUrl, rating: d.ratingCount ? d.ratingSum / d.ratingCount : null, jobs: d.completedJobs, vehicleLabel: d.vehicleLabel };
  };
  const serialize = (b: DBooking) => {
    const c = userById(b.userId);
    const item = b.items.find((i) => i.kind === 'service');
    const s = db.services.find((x) => x.id === item?.serviceId);
    return {
      ...b,
      service: s ? { id: s.id, name: item!.name, description: s.description, imageUrl: item!.image ?? s.imageUrl } : null,
      vehicle: db.vehicles.find((v) => v.id === b.vehicleId)!,
      address: db.addresses.find((a) => a.id === b.addressId)!,
      customer: { id: c.id, name: c.name, phone: c.phone, avatarUrl: c.avatarUrl },
      driver: driverView(b.driverId),
    };
  };
  const me = (u: DUser) => {
    const base = { id: u.id, name: u.name, email: u.email, phone: u.phone, avatarUrl: u.avatarUrl, role: u.role };
    if (u.role !== 'CUSTOMER') return { ...base, driver: db.drivers.find((d) => d.userId === u.id) };
    const mine = db.bookings.filter((b) => b.userId === u.id);
    const ratings = mine.flatMap((b) => (b.review ? [b.review.serviceRating] : []));
    return {
      ...base,
      customer: {
        notificationsEnabled: u.notificationsEnabled, language: u.language, theme: u.theme, creditPence: u.creditPence,
        unreadNotifications: db.notifications.filter((n) => n.userId === u.id && !n.readAt).length,
        stats: {
          bookings: mine.length,
          averageRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
          rewardsPence: db.rewards.filter((r) => r.referrerId === u.id).reduce((s, r) => s + r.amountPence, 0),
        },
      },
    };
  };

  /* ---------- test sign-in ---------- */
  if (is('POST', '/auth/login')) {
    const parsed = loginSchema.safeParse(body);
    const u = parsed.success ? db.users.find((x) => x.email === parsed.data.email) : undefined;
    if (!u || !parsed.success || parsed.data.password !== DEMO_PASSWORD) return fail(401, 'Email or password is incorrect');
    if (u.role === 'SUPER_ADMIN') return fail(403, 'Administrators sign in on the web dashboard');
    localStorage.setItem(SESSION, u.id);
    return me(u);
  }
  if (is('POST', '/auth/logout')) { localStorage.removeItem(SESSION); return { ok: true }; }

  const current = db.users.find((u) => u.id === localStorage.getItem(SESSION)) ?? fail(401, 'Please sign in');
  const live = db.bookings.find((b) => b.id === 'bk-live')!;

  /* ---------- the booking click-through: nothing is created ---------- */
  if (is('POST', '/quote')) {
    const input = body as { serviceId: string; addonIds?: string[]; promoCode?: string };
    const service = db.services.find((s) => s.id === input.serviceId) ?? fail(404, 'Service not found');
    const pack = service.packages[0]!;
    const addons = service.addons.filter((a) => input.addonIds?.includes(a.id));
    const subtotal = pack.pricePence + addons.reduce((s, a) => s + a.pricePence, 0);
    const promo = db.promos.find((p) => p.code === input.promoCode);
    const discount = promo ? Math.round((subtotal * promo.value) / 100) : 0;
    return {
      service: { id: service.id, name: service.name, description: service.description, imageUrl: service.imageUrl, slug: service.slug },
      packageName: pack.name, durationMin: pack.durationMin, subtotalPence: subtotal, discountPence: discount, discountLabel: promo ? `${promo.value}%` : '', creditPence: 0,
      totalPence: subtotal - discount, promotionId: promo?.id ?? null, promoError: input.promoCode && !promo ? 'This code is not valid' : null, subscription: null,
      items: [{ kind: 'service', name: service.name, pricePence: pack.pricePence, serviceId: service.id }, ...addons.map((a) => ({ kind: 'addon', name: a.name, pricePence: a.pricePence, serviceId: null }))],
    };
  }
  if (is('POST', '/bookings')) return serialize(live);
  if (method === 'POST' && root === 'bookings' && action === 'pay') {
    if ((body as { token?: string }).token !== 'tok_sandbox_ok') return fail(402, 'Your payment was declined (test payment)');
    return serialize(live);
  }
  // Screens send these by themselves; accept them quietly.
  if (is('POST', '/notifications/read') || is('POST', '/driver/location')) return { ok: true };

  if (method !== 'GET') return fail(403, STATIC);

  /* ---------- screens' content ---------- */
  if (is('GET', '/me')) return me(current);
  if (is('GET', '/notifications')) return db.notifications.filter((n) => n.userId === current.id);
  if (is('GET', '/services')) return db.services;
  if (is('GET', '/plans')) return db.plans;
  if (is('GET', '/offers')) return [...db.promos].sort((a, b) => Number(b.banner) - Number(a.banner));
  if (is('GET', '/coverage')) return { covered: true, area: 'London' };
  if (is('GET', '/availability')) {
    const date = url.searchParams.get('date') ?? '';
    const slots = Object.entries(PERIODS).flatMap(([period, p]) => {
      const starts: { startMin: number; period: string; available: boolean }[] = [];
      for (let m = p.from; m < p.to; m += SLOT_STEP_MIN) {
        if (m < BREAK.from || m >= BREAK.to) starts.push({ startMin: m, period, available: londonToUtc(date, m).getTime() > Date.now() + 30 * 60_000 });
      }
      return starts;
    });
    return { date, slots };
  }
  if (root === 'vehicles') return db.vehicles.filter((v) => v.userId === current.id);
  if (root === 'addresses') return db.addresses.filter((a) => a.userId === current.id);
  if (root === 'subscriptions') return [];
  if (root === 'support') return [];

  const mine = (b: DBooking) => b.userId === current.id || driverView(b.driverId)?.userId === current.id;
  if (is('GET', '/bookings')) return db.bookings.filter((b) => b.userId === current.id).sort((a, b) => b.startAt.localeCompare(a.startAt)).map(serialize);
  if (root === 'bookings') {
    const b = db.bookings.find((x) => x.id === id && mine(x)) ?? fail(404, 'Booking not found');
    if (!action) return serialize(b);
    if (action === 'messages') return db.messages.filter((m) => m.bookingId === b.id);
    if (action === 'tracking') {
      const a = db.addresses.find((x) => x.id === b.addressId)!;
      const destination = { lat: a.lat, lng: a.lng };
      const d = db.drivers.find((x) => x.id === b.driverId);
      if (b.id !== live.id || !d) return { status: b.status, destination, provider: null, route: null };
      const from = { lat: d.lastLat, lng: d.lastLng };
      const at = (x: number, y: number) => [from.lat + (destination.lat - from.lat) * x, from.lng + (destination.lng - from.lng) * y];
      // A drawn line with fixed figures: there is no routing or GPS behind a static preview.
      // The tracking design shows the moment the provider is still on the way.
      return { status: 'ON_THE_WAY', destination, provider: { ...from, at: new Date().toISOString() }, route: { points: [at(0, 0), at(0.34, 0.16), at(0.4, 0.62), at(0.82, 0.74), at(1, 1)], distanceKm: 1.2, etaMin: 6, source: 'sample' } };
    }
  }
  if (is('GET', '/conversations')) {
    return db.bookings.filter((b) => b.driverId && b.status !== 'CANCELLED' && mine(b)).sort((a, b) => b.startAt.localeCompare(a.startAt)).map((b) => {
      const other = current.role === 'DRIVER' ? userById(b.userId) : userById(driverView(b.driverId)!.userId);
      return { bookingId: b.id, name: other.name, avatarUrl: other.avatarUrl, service: b.items[0]?.name, status: b.status, last: db.messages.filter((m) => m.bookingId === b.id).at(-1) ?? null, unread: 0 };
    });
  }
  if (is('GET', '/referrals')) {
    const rewards = db.rewards.filter((r) => r.referrerId === current.id);
    return {
      code: current.referralCode, url: `https://asapgo.app/ref/${current.referralCode}`, rewardPence: REFERRAL_REWARD_PENCE, friendPercent: REFERRAL_FRIEND_PERCENT,
      stats: { referred: db.users.filter((u) => u.referredBy === current.id).length, completed: rewards.length, earnedPence: rewards.reduce((s, r) => s + r.amountPence, 0) },
      creditPence: current.creditPence,
      history: rewards.map((r) => ({ id: r.id, name: userById(r.referredId).name, amountPence: r.amountPence, createdAt: r.createdAt })),
    };
  }
  if (root === 'driver') {
    const d = db.drivers.find((x) => x.userId === current.id) ?? fail(403, 'Drivers only');
    const jobs = db.bookings.filter((b) => b.driverId === d.id).sort((a, b) => a.startAt.localeCompare(b.startAt));
    if (id === 'jobs') return jobs.map(serialize);
    if (id === 'earnings') {
      const rows = jobs.filter((j) => j.status === 'COMPLETED').reverse().map((j) => ({
        id: j.id, reference: j.reference, service: j.items[0]?.name, completedAt: j.startAt, amountPence: Math.round((j.subtotalPence * d.payoutPercent) / 100),
      }));
      const since = (days: number) => rows.filter((r) => new Date(r.completedAt).getTime() >= Date.now() - days * 86400_000).reduce((s, r) => s + r.amountPence, 0);
      return { todayPence: since(1), weekPence: since(7), totalPence: since(36500), jobs: rows.length, rating: d.ratingSum / d.ratingCount, payoutPercent: d.payoutPercent, rows };
    }
  }
  return fail(404, 'Not found');
}
