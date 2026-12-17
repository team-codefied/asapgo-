import type { BookingStatus } from '@asapgo/shared';

export type Role = 'CUSTOMER' | 'DRIVER' | 'SUPER_ADMIN';
export type User = {
  id: string; name: string; email: string; phone: string; avatarUrl: string | null; role: Role;
  customer?: { notificationsEnabled: boolean; language: string; theme: 'dark' | 'light' | 'system'; creditPence: number; unreadNotifications: number; stats: { bookings: number; averageRating: number | null; rewardsPence: number } };
  driver?: { online: boolean; code: string; vehicleLabel: string };
};
export type Vehicle = { id: string; make: string; model: string; year: number; registration: string; type: string; color: string; isPrimary: boolean };
export type Address = { id: string; label: string; line1: string; city: string; postcode: string; lat: number; lng: number; isDefault: boolean };
export type Service = {
  id: string; slug: string; name: string; description: string; longText: string; category: string; imageUrl: string; listImageUrl: string | null; popular: boolean; featured: boolean;
  packages: { id: string; name: string; vehicleTypes: string[]; durationMin: number; pricePence: number; isDefault: boolean }[];
  addons: { id: string; name: string; pricePence: number }[];
};
export type Offer = { id: string; code: string; title: string; description: string; category: string; type: 'PERCENT' | 'FIXED'; value: number; imageUrl: string; banner: boolean; serviceId: string | null; validTo: string; firstBookingOnly: boolean };
export type Quote = {
  durationMin: number; packageName: string; subtotalPence: number; discountPence: number; discountLabel: string; creditPence: number; totalPence: number; promoError: string | null;
  service: { id: string; name: string; description: string; imageUrl: string; slug: string }; subscription: { id: string; name: string } | null;
};
export type Booking = {
  id: string; reference: string; status: BookingStatus; startAt: string; durationMin: number; createdAt: string;
  subtotalPence: number; discountPence: number; creditPence: number; totalPence: number; cancelReason: string | null;
  items: { id: string; kind: string; name: string; pricePence: number }[];
  service: { id: string; name: string; description: string; imageUrl: string } | null;
  vehicle: Vehicle; address: Address;
  history: { id: string; status: BookingStatus; note: string | null; photos: string[]; createdAt: string }[];
  payments: { id: string; method: string; status: string; amountPence: number; createdAt: string }[];
  review: { serviceRating: number; providerRating: number; text: string; images: { url: string }[] } | null;
  customer: { id: string; name: string; phone: string; avatarUrl: string | null };
  driver: { id: string; userId: string; name: string; phone: string; avatarUrl: string | null; rating: number | null; jobs: number; vehicleLabel: string } | null;
};
export type Message = { id: string; senderId: string; body: string; images: string[]; readAt: string | null; createdAt: string };
