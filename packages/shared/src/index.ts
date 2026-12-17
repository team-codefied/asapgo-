import { z } from 'zod';

export const TIMEZONE = 'Europe/London';
export const VEHICLE_TYPES = ['Hatchback', 'Saloon', 'Estate', 'SUV', 'Van'] as const;
export const PAYMENT_METHODS = ['card', 'paypal', 'google_pay', 'subscription'] as const;
export const SLOT_STEP_MIN = 30;
/** No appointments start during the providers' lunch break. */
export const BREAK = { from: 13 * 60, to: 14 * 60 } as const;
export const PERIODS = {
  morning: { label: 'Morning', from: 8 * 60, to: 12 * 60 },
  afternoon: { label: 'Afternoon', from: 12 * 60, to: 17 * 60 },
  evening: { label: 'Evening', from: 17 * 60, to: 20 * 60 },
} as const;
export type Period = keyof typeof PERIODS;

export type BookingStatus =
  | 'PENDING_PAYMENT' | 'CONFIRMED' | 'ASSIGNED' | 'ACCEPTED' | 'ON_THE_WAY'
  | 'IN_PROGRESS' | 'FINAL_INSPECTION' | 'COMPLETED' | 'CANCELLED';

/** Allowed booking state transitions. The API rejects anything else. */
export const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING_PAYMENT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['ASSIGNED', 'CANCELLED'],
  ASSIGNED: ['ACCEPTED', 'CONFIRMED', 'CANCELLED'],
  ACCEPTED: ['ON_THE_WAY', 'CANCELLED'],
  ON_THE_WAY: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['FINAL_INSPECTION'],
  FINAL_INSPECTION: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};
export const CUSTOMER_CANCELLABLE: BookingStatus[] = ['PENDING_PAYMENT', 'CONFIRMED', 'ASSIGNED', 'ACCEPTED'];
export const DRIVER_STEPS = ['ON_THE_WAY', 'IN_PROGRESS', 'FINAL_INSPECTION', 'COMPLETED'] as const;

/* ---------- money & time ---------- */
export const money = (pence: number, decimals = true) =>
  `£${(pence / 100).toFixed(decimals || pence % 100 ? 2 : 0)}`;

const parts = (d: Date) => {
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIMEZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).formatToParts(d);
  const get = (t: string) => Number(p.find((x) => x.type === t)!.value);
  return { y: get('year'), mo: get('month'), d: get('day'), h: get('hour'), mi: get('minute') };
};
const pad = (n: number) => String(n).padStart(2, '0');

/** London calendar date (YYYY-MM-DD) of an instant. */
export const londonDate = (d: Date) => { const p = parts(d); return `${p.y}-${pad(p.mo)}-${pad(p.d)}`; };
export const londonMinutes = (d: Date) => { const p = parts(d); return p.h * 60 + p.mi; };
/** Instant for a London wall-clock date + minutes after midnight. */
export const londonToUtc = (date: string, minutes: number) => {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const guess = Date.UTC(y, m - 1, d, 0, minutes);
  const p = parts(new Date(guess));
  const shown = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
  return new Date(guess - (shown - guess));
};
export const clock = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  return `${pad(h % 12 || 12)}:${pad(minutes % 60)} ${h < 12 ? 'AM' : 'PM'}`;
};
export const fmtTime = (iso: string | Date) => clock(londonMinutes(new Date(iso)));
export const fmtDay = (iso: string | Date, year = true) => {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: TIMEZONE, ...o }).format(d);
  return `${f({ weekday: 'short' })}, ${f({ day: '2-digit' })} ${f({ month: 'short' })}${year ? ' ' + f({ year: 'numeric' }) : ''}`;
};

/* ---------- request schemas ---------- */
/** A bundled image path or a photo stored on the device as a data URL. */
const photo = z.string().max(2_000_000);
const password = z.string().min(8, 'Password must be at least 8 characters').max(100);
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(60),
  email: z.string().trim().toLowerCase().email('Enter a valid email'),
  phone: z.string().trim().min(7, 'Enter a phone number').max(20),
  password,
  referralCode: z.string().trim().toUpperCase().max(20).optional(),
});
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email('Enter a valid email'), password: z.string().min(1, 'Enter your password') });
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().min(7).max(20),
  avatarUrl: photo.nullable(),
  notificationsEnabled: z.boolean(),
  language: z.enum(['en-GB', 'en-US']),
  theme: z.enum(['dark', 'light', 'system']),
}).partial();
export const vehicleSchema = z.object({
  make: z.string().trim().min(1, 'Make is required').max(40),
  model: z.string().trim().min(1, 'Model is required').max(40),
  year: z.coerce.number().int().min(1950, 'Check the year').max(2028, 'Check the year'),
  registration: z.string().trim().toUpperCase().min(2, 'Registration is required').max(10),
  type: z.enum(VEHICLE_TYPES),
  color: z.enum(['white', 'black', 'silver', 'blue']).default('white'),
  isPrimary: z.boolean().optional(),
});
export const addressSchema = z.object({
  label: z.string().trim().min(1).max(30),
  line1: z.string().trim().min(3, 'Enter the street address').max(120),
  city: z.string().trim().min(2).max(60),
  postcode: z.string().trim().toUpperCase().min(3).max(10),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  isDefault: z.boolean().optional(),
});
export const quoteSchema = z.object({
  serviceId: z.string(),
  vehicleId: z.string(),
  addonIds: z.array(z.string()).max(10).default([]),
  promoCode: z.string().trim().toUpperCase().max(30).optional(),
});
export const bookingSchema = quoteSchema.extend({
  addressId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startMin: z.number().int().min(0).max(1439),
  idempotencyKey: z.string().min(8).max(60),
  useSubscription: z.boolean().optional(),
});
export const paySchema = z.object({
  method: z.enum(PAYMENT_METHODS),
  /** Token from the gateway SDK. Sandbox accepts tok_sandbox_ok / tok_sandbox_decline. Card numbers are never sent. */
  token: z.string().max(100),
  idempotencyKey: z.string().min(8).max(60),
});
export const reviewSchema = z.object({
  serviceRating: z.number().int().min(1).max(5),
  providerRating: z.number().int().min(1).max(5),
  text: z.string().trim().max(500),
  images: z.array(photo).max(3).default([]),
});
export const messageSchema = z.object({
  body: z.string().trim().max(1000).default(''),
  images: z.array(photo).max(5).default([]),
}).refine((m) => m.body.length > 0 || m.images.length > 0, 'Message is empty');
export const supportSchema = z.object({ subject: z.string().trim().min(3).max(100), message: z.string().trim().min(5).max(1000), bookingId: z.string().optional() });
export const progressSchema = z.object({ status: z.enum(DRIVER_STEPS), note: z.string().max(300).optional(), photos: z.array(photo).max(6).default([]) });
export const locationSchema = z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180), bookingId: z.string().optional() });

export type VehicleInput = z.infer<typeof vehicleSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
