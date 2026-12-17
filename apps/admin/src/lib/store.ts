/** Fixed sample records. The alpha dashboard is a static preview: nothing can be changed. */
import { createStore } from 'solid-js/store';
import { createSignal } from 'solid-js';
import { demoData, type DPromo, type DService } from '@asapgo/shared/demo';

export type Status = 'Pending' | 'Unassigned' | 'Assigned' | 'In Progress' | 'Completed' | 'Cancelled';
export const STATUSES: Status[] = ['Pending', 'Unassigned', 'Assigned', 'In Progress', 'Completed', 'Cancelled'];
export type Booking = { id: string; customerId: string; driverId: string | null; serviceId: string; service: string; at: number; status: Status; amount: number; area: string; method: string; refunded: boolean; rating: number | null };
export type Customer = { id: string; name: string; email: string; phone: string; area: string; active: boolean; avatar: string | null; joined: number };
export type Driver = { id: string; name: string; email: string; phone: string; area: string; vehicle: string; plate: string; color: string; status: 'Online' | 'On Break' | 'Offline' | 'Inactive'; rating: number; onTime: number; avatar: string | null; paidUntil: number; lat: number; lng: number };
export type Data = {
  bookings: Booking[]; customers: Customer[]; drivers: Driver[]; services: DService[]; promos: DPromo[];
  referral: { enabled: boolean; rewardPence: number; friendPercent: number };
  referrals: { referrer: string; referred: string; pence: number; at: number }[];
  payouts: { id: string; driverId: string; pence: number; jobs: number; at: number }[];
  tickets: { id: string; from: string; subject: string; open: boolean }[];
};

export const DAY = 86400_000;
export const AREAS = ['London', 'Manchester', 'Birmingham', 'Leeds'];
export const PAYOUT = 0.35;
const COORDS: Record<string, [number, number]> = { London: [51.5074, -0.1278], Manchester: [53.4808, -2.2426], Birmingham: [52.4862, -1.8904], Leeds: [53.8008, -1.5491] };

function seed(): Data {
  let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]!;
  const now = Date.now();
  const base = demoData(now);
  const first = ['James', 'Emma', 'Daniel', 'Sophie', 'Oliver', 'Amelia', 'Liam', 'Isabella', 'Henry', 'Grace', 'Noah', 'Ava', 'Ethan', 'Mia', 'Lucas', 'Chloe', 'Jacob', 'Ella', 'Harry', 'Lily'];
  const last = ['Carter', 'Wilson', 'Green', 'Adams', 'Reed', 'Brooks', 'Harris', 'Turner', 'Walker', 'Mitchell', 'Clarke', 'Hughes', 'Price', 'Bennett', 'Cooper', 'Ward', 'Morgan', 'Bailey', 'Foster', 'Gray', 'Hayes', 'Collins', 'Parker'];
  const area = () => { const r = rnd(); return r < 0.46 ? 'London' : r < 0.69 ? 'Manchester' : r < 0.86 ? 'Birmingham' : 'Leeds'; };
  const phone = () => `+44 7700 ${100000 + Math.floor(rnd() * 899999)}`;
  const email = (name: string, domain = 'example.com') => `${name.toLowerCase().replace(/ /g, '.')}@${domain}`;

  const named = ['James Carter', 'Emma Wilson', 'Daniel Green', 'Sophie Adams', 'Oliver Reed', 'Amelia Brooks', 'Liam Harris', 'Isabella Turner', 'Henry Walker', 'Grace Mitchell'];
  const customers: Customer[] = Array.from({ length: 458 }, (_, i) => {
    const name = named[i] ?? `${first[i % first.length]} ${last[(i * 7) % last.length]}`;
    return {
      id: `CUS-${1024 + i}`, name, email: email(i < named.length ? name : `${name} ${i}`), phone: phone(), area: i ? area() : 'London',
      active: i < 8 ? i !== 4 && i !== 6 : i % 12 !== 0, avatar: i < 8 ? `/img/cus-${i}.png` : null, joined: now - (i >= 426 ? rnd() * 25 : 40 + rnd() * 300) * DAY,
    };
  });

  const driverNames = ['James Carter', 'John Miller', 'Michael Roberts', 'David Brown', 'Thomas Reed', 'Mark Wilson', 'Peter Collins', 'Andrew Hayes'];
  const cars = ['Audi A4', 'BMW X5', 'Mercedes C-Class', 'Range Rover Sport', 'Audi Q5', 'BMW 3 Series', 'Ford Kuga', 'Volvo XC60'];
  const colors = ['white', 'black', 'silver', 'blue'];
  const drivers: Driver[] = Array.from({ length: 36 }, (_, i) => {
    const name = driverNames[i] ?? `${first[(i * 3 + 4) % first.length]} ${last[(i * 5 + 2) % last.length]}`;
    const where = i < 3 ? 'London' : area();
    return {
      id: `DRV-${1001 + i}`, name, email: email(name, 'asapgo.test'), phone: phone(), area: where, vehicle: cars[i % 8]!,
      plate: `${pick(['AB', 'XY', 'MC', 'RR', 'BJ'])}${10 + Math.floor(rnd() * 13)} ${pick(['CDE', 'ZRT', 'DMN', 'ASD', 'GHT', 'KLP'])}`, color: colors[i % 4]!,
      status: i === 3 || i === 19 ? 'On Break' : i === 7 || i === 23 ? 'Offline' : 'Online', rating: Math.round((4.6 + rnd() * 0.4) * 10) / 10,
      onTime: 88 + Math.floor(rnd() * 11), avatar: i < 8 ? `/img/drv-${i}.png` : null, paidUntil: now - 7 * DAY,
      lat: COORDS[where]![0] + (rnd() - 0.5) * 0.08, lng: COORDS[where]![1] + (rnd() - 0.5) * 0.12,
    };
  });

  const weights: [string, number][] = [['premium-detail', 28], ['interior-cleaning', 20], ['basic-wash', 18], ['full-valet', 14], ['shine-protect', 12], ['standard-wash', 8]];
  const anyService = () => { let r = rnd() * 100; for (const [id, w] of weights) if ((r -= w) < 0) return id; return 'standard-wash'; };
  const bookings: Booking[] = [];
  const make = (daysAgo: number, status: Status, serviceId: string, driverIndex: number | null, customerIndex: number) => {
    const i = bookings.length;
    const s = base.services.find((x) => x.id === serviceId)!;
    const c = customers[customerIndex]!;
    const at = new Date(now - daysAgo * DAY);
    at.setHours(9 + (i % 9), i % 2 ? 30 : 0, 0, 0);
    bookings.push({
      id: `ASG-${4587 + i}`, customerId: c.id, driverId: driverIndex === null ? null : drivers[driverIndex]!.id, serviceId, service: s.name, at: at.getTime(), status,
      amount: s.packages[0]!.pricePence, area: c.area, method: pick(['Visa', 'Visa', 'Mastercard', 'Mastercard', 'Apple Pay', 'Google Pay', 'PayPal']),
      refunded: status === 'Cancelled' && rnd() < 0.3, rating: status === 'Completed' ? (rnd() < 0.86 ? 5 : 4) : null,
    });
  };
  // The ten newest mirror the design; the rest fill the last three months.
  const recent: [Status, string, number | null][] = [['In Progress', 'premium-detail', 0], ['Assigned', 'interior-cleaning', 1], ['Unassigned', 'basic-wash', null], ['Completed', 'full-valet', 2], ['Unassigned', 'interior-cleaning', null], ['Pending', 'shine-protect', null], ['In Progress', 'basic-wash', 2], ['Pending', 'shine-protect', null], ['Unassigned', 'basic-wash', null], ['Assigned', 'premium-detail', 1]];
  recent.forEach(([status, serviceId, d], i) => make(status === 'Completed' ? 0.5 : -Math.floor(i / 3), status, serviceId, d, i));
  const past = (count: number, from: number, span: number, cancelled: number) => {
    for (let k = 0; k < count; k++) {
      // More recent days are busier, which gives the growth the reports show.
      const daysAgo = from + Math.floor(span * Math.pow(rnd(), 1.35));
      make(daysAgo, k % Math.floor(count / cancelled) === 0 ? 'Cancelled' : 'Completed', anyService(), rnd() < 0.4 ? Math.floor(rnd() * 3) : Math.floor(rnd() * 36), Math.floor(rnd() * 458));
    }
  };
  past(276, 1, 29, 18);
  past(242, 30, 30, 20);
  past(228, 60, 30, 19);

  return {
    bookings, customers, drivers, services: base.services, promos: base.promos,
    referral: { enabled: true, rewardPence: 2000, friendPercent: 10 },
    referrals: Array.from({ length: 214 }, (_, i) => ({ referrer: customers[i % 4]!.id, referred: customers[4 + (i % 200)]!.id, pence: 1000, at: now - i * 0.4 * DAY })),
    payouts: [],
    tickets: [{ id: 'T-1', from: 'Emma Wilson', subject: 'Can I move my booking to Friday?', open: true }, { id: 'T-2', from: 'Liam Harris', subject: 'Receipt for my last wash', open: true }],
  };
}

export const [data] = createStore<Data>(seed());

export const [message, setMessage] = createSignal('');
let timer: ReturnType<typeof setTimeout>;
/** What every action that would change something does in the static preview. */
export function preview() {
  setMessage('This is a static preview, so nothing is saved or changed.');
  clearTimeout(timer);
  timer = setTimeout(() => setMessage(''), 3200);
}

export const customer = (id: string) => data.customers.find((c) => c.id === id)!;
export const driver = (id: string | null) => data.drivers.find((d) => d.id === id);
export const activeJob = (driverId: string) => data.bookings.find((b) => b.driverId === driverId && b.status === 'In Progress');
export const driverState = (d: Driver) => (activeJob(d.id) && d.status === 'Online' ? 'On Job' : d.status);
export const paid = (b: Booking) => !b.refunded && b.status !== 'Cancelled';
export const sum = <T,>(list: readonly T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0);
export const money = (pence: number) => `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
export const when = (t: number) => `${day(t)}, ${new Date(t).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
export const lastDays = (days: number) => data.bookings.filter((b) => b.at > Date.now() - days * DAY && b.at <= Date.now());
/** Percentage change in a measure between the last `days` and the period before. */
export function growth(f: (list: Booking[]) => number, days = 30) {
  const now = Date.now();
  const window = (from: number, to: number) => data.bookings.filter((b) => b.at > now - from * DAY && b.at <= now - to * DAY);
  const previous = f(window(2 * days, days));
  return previous ? Math.round(((f(window(days, 0)) - previous) / previous) * 100) : 0;
}
export function exportCsv(name: string, rows: (string | number)[][]) {
  // A leading =, +, - or @ would be run as a formula by spreadsheets.
  const cell = (v: string | number) => { const s = String(v); return `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }));
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
