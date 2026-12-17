/** Built-in sample data. The alpha has no server, so both apps start from this. */
import type { BookingStatus } from './index';

export const DEMO_PASSWORD = 'AsapGo#Dev1';
export const REFERRAL_REWARD_PENCE = 2000;
export const REFERRAL_FRIEND_PERCENT = 10;
const DAY = 86400_000;

export type DUser = {
  id: string; role: 'CUSTOMER' | 'DRIVER' | 'SUPER_ADMIN'; name: string; email: string; phone: string; avatarUrl: string | null; passwordHash: string | null;
  notificationsEnabled: boolean; language: string; theme: 'dark' | 'light' | 'system'; creditPence: number; referralCode: string; referredBy: string | null; createdAt: string;
};
export type DDriver = { id: string; userId: string; code: string; vehicleLabel: string; online: boolean; ratingSum: number; ratingCount: number; completedJobs: number; payoutPercent: number; lastLat: number; lastLng: number };
export type DVehicle = { id: string; userId: string; make: string; model: string; year: number; registration: string; type: string; color: string; isPrimary: boolean; deleted?: boolean };
export type DAddress = { id: string; userId: string; label: string; line1: string; city: string; postcode: string; lat: number; lng: number; isDefault: boolean; deleted?: boolean };
export type DService = {
  id: string; slug: string; name: string; description: string; longText: string; category: string; imageUrl: string; listImageUrl: string | null; popular: boolean; featured: boolean; active: boolean;
  packages: { id: string; name: string; vehicleTypes: string[]; durationMin: number; pricePence: number; isDefault: boolean }[];
  addons: { id: string; name: string; pricePence: number }[];
};
export type DPlan = { id: string; name: string; description: string; pricePence: number; washesPerMonth: number; serviceSlugs: string[] };
export type DPromo = { id: string; code: string; title: string; description: string; category: string; type: 'PERCENT' | 'FIXED'; value: number; imageUrl: string; banner: boolean; serviceId: string | null; validFrom: string; validTo: string; firstBookingOnly: boolean; perUserLimit: number; active: boolean };
export type DBooking = {
  id: string; reference: string; userId: string; driverId: string | null; status: BookingStatus; startAt: string; durationMin: number; createdAt: string;
  subtotalPence: number; discountPence: number; creditPence: number; totalPence: number; cancelReason: string | null; promotionId: string | null; subscriptionId: string | null; idempotencyKey: string; holdExpiresAt: string | null;
  items: { id: string; kind: string; name: string; pricePence: number; serviceId: string | null; image?: string }[];
  vehicleId: string; addressId: string; rejectedBy: string[];
  history: { id: string; status: BookingStatus; note: string | null; photos: string[]; createdAt: string }[];
  payments: { id: string; method: string; status: string; amountPence: number; createdAt: string; idempotencyKey: string }[];
  review: { serviceRating: number; providerRating: number; text: string; images: { url: string }[]; createdAt: string } | null;
};
export type DMessage = { id: string; bookingId: string; senderId: string; body: string; images: string[]; readAt: string | null; createdAt: string };
export type DemoData = {
  version: 1; users: DUser[]; drivers: DDriver[]; vehicles: DVehicle[]; addresses: DAddress[]; services: DService[]; plans: DPlan[]; promos: DPromo[];
  subscriptions: { id: string; userId: string; planId: string; status: string; washesLeft: number; renewsAt: string }[];
  bookings: DBooking[]; messages: DMessage[];
  notifications: { id: string; userId: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string }[];
  tickets: { id: string; userId: string; subject: string; message: string; status: string; createdAt: string }[];
  rewards: { id: string; referrerId: string; referredId: string; amountPence: number; createdAt: string }[];
  areas: { name: string; lat: number; lng: number; radiusKm: number }[];
};

export const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function demoData(now = Date.now()): DemoData {
  const iso = (ms: number) => new Date(ms).toISOString();
  const user = (id: string, role: DUser['role'], name: string, email: string, phone: string, extra: Partial<DUser> = {}): DUser => ({
    id, role, name, email, phone, avatarUrl: null, passwordHash: null, notificationsEnabled: true, language: 'en-GB', theme: 'dark', creditPence: 0,
    referralCode: id.toUpperCase(), referredBy: null, createdAt: iso(now - 90 * DAY), ...extra,
  });

  const users: DUser[] = [
    user('daniel', 'CUSTOMER', 'Daniel Carter', 'daniel.carter@asapgo.test', '+44 7700 900134', { avatarUrl: '/img/avatar-daniel.png', referralCode: 'DANIEL20', language: 'en-US' }),
    user('david', 'DRIVER', 'David Smith', 'david@asapgo.test', '+44 7700 900101', { avatarUrl: '/img/avatar-david.png' }),
    user('john', 'DRIVER', 'John Miller', 'john@asapgo.test', '+44 7700 900102'),
    user('michael', 'DRIVER', 'Michael Roberts', 'michael@asapgo.test', '+44 7700 900103'),
    user('akram', 'SUPER_ADMIN', 'Akram', 'admin@asapgo.test', '+44 7700 900100'),
  ];
  const drivers: DDriver[] = ([
    ['david', 531, 100, 490, 51.501, -0.142], ['john', 210, 80, 384, 51.515, -0.13], ['michael', 164, 60, 288, 51.53, -0.105],
  ] as const).map(([userId, completedJobs, ratingCount, ratingSum, lastLat, lastLng], i) => ({
    id: `drv-${userId}`, userId, code: `DRV-${1001 + i}`, vehicleLabel: 'Audi A4 (AB12 CDE)', online: true, completedJobs, ratingCount, ratingSum, payoutPercent: 70, lastLat, lastLng,
  }));

  const addons = ([['Interior Vacuum', 500], ['Tyre & Wheel Cleaning', 500], ['Dashboard Polish', 300], ['Wax Protection', 1000], ['Glass Treatment', 500], ['Odour Removal', 700]] as const)
    .map(([name, pricePence], i) => ({ id: `add-${i}`, name, pricePence }));
  const services: DService[] = ([
    ['basic-wash', 'Basic Wash', 'Exterior wash and rinse', 'Car Wash', 'svc-basic', 30, 1500, 'A careful hand wash, rinse and dry of the exterior, including wheels and glass.'],
    ['interior-cleaning', 'Interior Cleaning', 'Vacuum, dust and surface clean', 'Car Wash', 'svc-interior', 45, 2000, 'Seats and carpets vacuumed, dashboard and surfaces dusted and wiped down.'],
    ['standard-wash', 'Standard Wash', 'Exterior + interior clean', 'Car Wash', 'svc-standard', 45, 2500, 'Our exterior wash together with a full interior vacuum and wipe.'],
    ['premium-detail', 'Premium Detail', 'Complete deep clean & polish', 'Detailing', 'svc-premium', 60, 4000, 'Deep clean inside and out with machine polish for a showroom finish.'],
    ['shine-protect', 'Shine & Protect', 'Wash, polish and paint protection', 'Detailing', 'svc-shine', 75, 5500, 'Wash, polish and a sealant that protects paintwork and keeps water beading.'],
    ['full-valet', 'Full Valet', 'Complete interior & exterior valet', 'Maintenance', 'svc-valet', 120, 7500, 'The full works: shampooed interior, engine bay tidy, polish and wax.'],
  ] as const).map(([slug, name, description, category, img, mins, price, longText]) => ({
    id: slug, slug, name, description, category, longText, active: true,
    imageUrl: slug === 'premium-detail' ? '/img/svc-premium-card.png' : `/img/${img}.png`, listImageUrl: `/img/${img}.png`,
    popular: slug === 'premium-detail', featured: slug !== 'full-valet', addons,
    packages: [
      { id: `${slug}-std`, name: 'Standard', vehicleTypes: ['Hatchback', 'Saloon', 'Estate'], durationMin: mins, pricePence: price, isDefault: true },
      { id: `${slug}-suv`, name: 'SUV / 4x4', vehicleTypes: ['SUV'], durationMin: mins, pricePence: price, isDefault: false },
      { id: `${slug}-van`, name: 'Van (Small)', vehicleTypes: ['Van'], durationMin: mins + 10, pricePence: price + 500, isDefault: false },
    ],
  }));

  const plans: DPlan[] = [
    { id: 'fresh', name: 'Fresh Monthly', description: '2 Basic or Standard washes every month', pricePence: 3900, washesPerMonth: 2, serviceSlugs: ['basic-wash', 'standard-wash'] },
    { id: 'shine', name: 'Shine Club', description: '4 washes a month including interior cleaning', pricePence: 6900, washesPerMonth: 4, serviceSlugs: ['basic-wash', 'standard-wash', 'interior-cleaning'] },
    { id: 'pro', name: 'Detail Pro', description: '2 Premium Details every month', pricePence: 6900, washesPerMonth: 2, serviceSlugs: ['premium-detail'] },
  ];

  const year = new Date(now).getUTCFullYear();
  let validToMs = Date.UTC(year, 11, 31, 23, 59, 59);
  if (validToMs - now < 3 * DAY) validToMs = Date.UTC(year + 1, 11, 31, 23, 59, 59);
  const promos: DPromo[] = ([
    ['WELCOME10', 'Weekend Car Wash', 'on any weekend car wash', 'Car Wash', 10, 'offer-banner', true, null, 1],
    ['ASAP10', 'Special Offer', 'On your next booking', 'Car Wash', 10, 'offer-home', false, null, 100],
    ['PREMIUM20', 'Premium Car Detailing', 'on Premium Car Detailing', 'Detailing', 20, 'offer-banner', true, 'premium-detail', 1],
    ['INTERIOR15', 'Interior Deep Clean', "Refresh your car's interior with professional cleaning.", 'Car Wash', 15, 'offer-interior', false, 'interior-cleaning', 3],
    ['PAINT25', 'Paint Protection', 'Long-lasting shine and protection for your vehicle.', 'Detailing', 25, 'offer-paint', false, 'shine-protect', 1],
    ['DETAIL30', 'Complete Detailing Package', 'Exterior + Interior + Polish + Wax (Full Service)', 'Maintenance', 30, 'offer-detail', false, 'full-valet', 1],
  ] as const).map(([code, title, description, category, value, img, banner, serviceId, perUserLimit]) => ({
    id: code, code, title, description, category, type: 'PERCENT' as const, value, imageUrl: `/img/${img}.png`, banner, serviceId, perUserLimit,
    firstBookingOnly: false, active: true, validFrom: iso(now - 30 * DAY), validTo: iso(validToMs),
  }));

  const vehicles: DVehicle[] = ([
    ['Audi', 'A4', 2022, 'AB12 CDE', 'Saloon', 'white'], ['BMW', 'X5', 2021, 'XY34 2RT', 'SUV', 'black'],
    ['Mercedes', 'C-Class', 2020, 'MC56 BNM', 'Saloon', 'silver'], ['Range Rover', 'Sport', 2023, 'RR22 ASD', 'SUV', 'blue'],
  ] as const).map(([make, model, y, registration, type, color], i) => ({ id: `veh-${i}`, userId: 'daniel', make, model, year: y, registration, type, color, isPrimary: i === 0 }));
  const addresses: DAddress[] = [{ id: 'addr-home', userId: 'daniel', label: 'Home', line1: '221 Baker Street', city: 'London', postcode: 'NW1 6XE', lat: 51.52377, lng: -0.15846, isDefault: true }];

  const at = (days: number, hourUtc: number) => { const d = new Date(now + days * DAY); d.setUTCHours(hourUtc, 0, 0, 0); return d.getTime(); };
  const done: BookingStatus[] = ['CONFIRMED', 'ASSIGNED', 'ON_THE_WAY', 'IN_PROGRESS', 'FINAL_INSPECTION', 'COMPLETED'];
  const rows: [string, number, BookingStatus, number, string?][] = [
    ['premium-detail', -2, 'COMPLETED', 0, 'Outstanding service!'], ['interior-cleaning', 5, 'ACCEPTED', 0],
    ['standard-wash', -6, 'COMPLETED', 1, 'Great job, very professional!'], ['full-valet', -10, 'CANCELLED', 0],
    ['shine-protect', -18, 'COMPLETED', 1, 'Excellent finish and protection!'], ['basic-wash', 9, 'ACCEPTED', 0],
    ['basic-wash', -25, 'COMPLETED', 2, 'Quick and tidy.'], ['premium-detail', -33, 'COMPLETED', 0, 'Car looks brand new.'],
    ['standard-wash', -41, 'CANCELLED', 1], ['interior-cleaning', -49, 'COMPLETED', 2, 'Very thorough.'],
    ['basic-wash', -57, 'COMPLETED', 0, 'On time and friendly.'], ['shine-protect', -66, 'COMPLETED', 3, 'Superb shine.'],
  ];
  // History entries as the designs show them: [title, price, image].
  const shown: Record<number, [string, number, string]> = {
    0: ['Premium Detail', 14900, 'svc-premium-card'], 1: ['Interior Deep Clean', 12900, 'thumb-interior'], 2: ['Exterior Wash & Wax', 8900, 'thumb-wheel'],
    3: ['Engine Bay Cleaning', 9900, 'svc-valet'], 4: ['Ceramic Coating', 39900, 'thumb-ceramic'],
  };
  const bookings: DBooking[] = rows.map(([slug, days, status, v, review], i) => {
    const s = services.find((x) => x.slug === slug)!;
    const pack = s.packages[0]!;
    const startAt = at(days, 10 + (i % 6));
    const cancelled = status === 'CANCELLED';
    const [title, price, image]: [string, number, string?] = shown[i] ?? [s.name, pack.pricePence];
    const steps: BookingStatus[] = cancelled ? ['CONFIRMED', 'CANCELLED'] : status === 'COMPLETED' ? done : ['CONFIRMED', 'ASSIGNED', 'ACCEPTED'];
    return {
      id: `bk-${i}`, reference: `ASG-${4587 + i}`, userId: 'daniel', driverId: cancelled ? null : 'drv-david', status, startAt: iso(startAt), durationMin: pack.durationMin,
      createdAt: iso(startAt - 3 * DAY), subtotalPence: price, discountPence: 0, creditPence: 0, totalPence: price, cancelReason: cancelled ? 'Change of plans' : null,
      promotionId: null, subscriptionId: null, idempotencyKey: `seed-${i}`, holdExpiresAt: null, vehicleId: `veh-${v}`, addressId: 'addr-home', rejectedBy: [],
      items: [{ id: `it-${i}`, kind: 'service', name: title, serviceId: s.id, pricePence: price, image: image && `/img/${image}.png` }],
      history: steps.map((st, k) => ({ id: `h-${i}-${k}`, status: st, note: null, photos: [], createdAt: iso(Math.min(startAt, now) - 3600_000 + k * 600_000) })),
      payments: cancelled ? [] : [{ id: `pay-${i}`, method: 'card', status: 'SUCCEEDED', amountPence: price, createdAt: iso(startAt - 3 * DAY), idempotencyKey: `seed-pay-${i}` }],
      review: review ? { serviceRating: 5, providerRating: 5, text: review, images: [], createdAt: iso(startAt + DAY / 12) } : null,
    };
  });

  // 12 referred friends, 9 of whom completed a service.
  const rewards: DemoData['rewards'] = [];
  ['Oliver Reed', 'Emma Wilson', 'Liam Harris', 'Sophie Adams', 'Henry Walker', 'Grace Mitchell', 'Amelia Brooks', 'Isabella Turner', 'Daniel Green', 'Noah Clarke', 'Ava Hughes', 'Ethan Price'].forEach((name, i) => {
    users.push(user(`friend${i}`, 'CUSTOMER', name, `friend${i}@asapgo.test`, '+44 7700 900200', { referredBy: 'daniel', createdAt: iso(now - (60 - i * 4) * DAY) }));
    if (i < 9) rewards.push({ id: `rw-${i}`, referrerId: 'daniel', referredId: `friend${i}`, amountPence: REFERRAL_REWARD_PENCE, createdAt: iso(now - i * 4 * DAY) });
  });

  return {
    version: 1, users, drivers, vehicles, addresses, services, plans, promos, subscriptions: [], bookings, messages: [], rewards, tickets: [],
    notifications: [{ id: 'n-welcome', userId: 'daniel', title: 'Welcome to ASAP GO', body: 'Use code ASAP10 for 10% off your next booking.', link: '/offers', readAt: null, createdAt: iso(now) }],
    areas: [
      { name: 'London', lat: 51.5074, lng: -0.1278, radiusKm: 30 }, { name: 'Manchester', lat: 53.4808, lng: -2.2426, radiusKm: 20 },
      { name: 'Birmingham', lat: 52.4862, lng: -1.8904, radiusKm: 20 }, { name: 'Leeds', lat: 53.8008, lng: -1.5491, radiusKm: 15 },
    ],
  };
}
