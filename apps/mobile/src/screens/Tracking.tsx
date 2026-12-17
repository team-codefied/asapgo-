import { useNavigate, useParams } from '@solidjs/router';
import { createSignal, onCleanup, Show } from 'solid-js';
import { CarFront as Car, Check, Clock, Headset, Layers, LocateFixed, MapPin, MessageCircleMore, Minus, Phone, Plus, Route as RouteIcon, Star } from 'lucide-solid';
import { fmtTime, type BookingStatus } from '@asapgo/shared';
import { api, onEvent } from '../lib/api';
import type { Booking } from '../lib/types';
import { Avatar, Button, Header, live, Loaded } from '../components/ui';
import LiveMap from '../components/LiveMap';
import { WashCar } from '../components/icons';

type Point = { lat: number; lng: number };
type Track = { status: BookingStatus; destination: Point; provider: (Point & { at: string }) | null; route: { points: [number, number][]; distanceKm: number; etaMin: number; source: string } | null };

export default function Tracking() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, { refetch }] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);
  const [track, { refetch: reloadTrack }] = live(() => api<Track>(`/bookings/${params.id}/tracking`), ['booking']);
  const [theme, setTheme] = createSignal<'light' | 'dark'>('light');
  let map: { zoom: (d: number) => void; recentre: () => void; toggle: () => void } | undefined;

  // Location events trigger a throttled reload (route and ETA are computed server-side).
  let pending: ReturnType<typeof setTimeout> | undefined;
  const off = onEvent((e, p) => {
    if (e === 'location' && p.bookingId === params.id) pending ??= setTimeout(() => { pending = undefined; void reloadTrack(); }, 1500);
  });
  const poll = setInterval(() => void reloadTrack(), 15000); // fallback if the socket drops
  onCleanup(() => { off(); clearInterval(poll); clearTimeout(pending); });

  const step = () => { const s = track.latest?.status ?? booking.latest?.status; return s === 'COMPLETED' ? 2 : s === 'IN_PROGRESS' || s === 'FINAL_INSPECTION' ? 1 : s === 'ON_THE_WAY' ? 0 : -1; };
  const route = () => track.latest?.route;
  const arrival = () => (step() === 0 && route() ? `${route()!.etaMin} mins` : step() >= 1 ? 'Arrived' : '—');
  const distance = () => (step() === 0 && route() ? `${route()!.distanceKm.toFixed(1)} km` : step() >= 1 ? '0 km' : '—');
  const eta = () => (step() === 0 && route() ? fmtTime(new Date(Date.now() + route()!.etaMin * 60000)) : booking.latest ? fmtTime(booking.latest.startAt) : '—');
  const Dot = (p: { at: number; label: string; icon: typeof Car }) => (
    <div class="flex w-190 flex-col items-center gap-14 text-center text-[23px] leading-[27px]">
      <span class={`grid size-76 place-items-center rounded-full ${step() >= p.at ? 'btn-red' : 'btn-dark'}`}><p.icon class="size-40" /></span>
      {p.label}
    </div>
  );

  return (
    <div class="screen !pb-30">
      <Header title="Live Provider Tracking" subtitle="Track your service provider in real time" />
      <div class="relative -mx-22 mt-18 h-517 overflow-hidden rounded-[30px] bg-surface">
        <Show when={track.latest}>
          <LiveMap class="size-full" theme={theme()} center={track.latest!.destination} zoom={14} destination={track.latest!.destination} provider={track.latest!.provider} route={track.latest!.route?.points} ref={(c) => (map = c)} />
        </Show>
        <button class="absolute right-22 top-22 z-[500] grid size-62 place-items-center rounded-full border-0 bg-[#17181b] text-white" aria-label="Map style" onClick={() => { map?.toggle(); setTheme(theme() === 'light' ? 'dark' : 'light'); }}><Layers class="size-34" /></button>
        <button class="absolute right-22 bottom-155 z-[500] grid size-62 place-items-center rounded-full border-0 bg-[#17181b] text-white" aria-label="Recentre" onClick={() => map?.recentre()}><LocateFixed class="size-34" /></button>
        <div class="absolute bottom-24 right-22 z-[500] flex w-62 flex-col overflow-hidden rounded-full bg-[#17181b] text-white">
          <button class="grid h-58 place-items-center border-0 bg-transparent" aria-label="Zoom in" onClick={() => map?.zoom(1)}><Plus class="size-32" /></button>
          <button class="grid h-58 place-items-center border-0 bg-transparent" aria-label="Zoom out" onClick={() => map?.zoom(-1)}><Minus class="size-32" /></button>
        </div>
      </div>

      <Loaded res={booking} retry={refetch}>{(b) => (
        <>
          <div class="card -mx-11 mt-16 flex h-148 items-center gap-28 px-27">
            <Show when={b.driver} fallback={<span class="text-muted">We're assigning a provider. You'll be notified.</span>}>
              <Avatar src={b.driver!.avatarUrl} name={b.driver!.name} class="size-110" />
              <span class="min-w-0 flex-1">
                <b class="block truncate text-[34px]">{b.driver!.name}</b>
                <span class="flex items-center gap-14 text-[25px]"><Star class="size-32 text-warning" fill="currentColor" />{b.driver!.rating?.toFixed(1) ?? 'New'} ({b.driver!.jobs} jobs)</span>
              </span>
              <a class="btn-red grid size-80 flex-none place-items-center rounded-full" href={`tel:${b.driver!.phone}`} aria-label="Call provider"><Phone class="size-40" fill="currentColor" /></a>
              <button class="btn-red grid size-80 flex-none place-items-center rounded-full" aria-label="Chat with provider" onClick={() => nav(`/chat/${b.id}`)}><MessageCircleMore class="size-44" /></button>
            </Show>
          </div>

          <div class="relative mt-34 flex justify-between px-13">
            <div class="absolute left-108 right-108 top-35 h-7 bg-line"><div class="h-full bg-primary shadow-[0_0_12px_#f60613]" style={{ width: `${step() >= 2 ? 100 : step() === 1 ? 50 : step() === 0 ? 27 : 0}%` }} /></div>
            <div class="relative"><Dot at={0} label="On the Way" icon={Car} /></div>
            <div class="relative"><Dot at={1} label="Service In Progress" icon={WashCar} /></div>
            <div class="relative"><Dot at={2} label="Completed" icon={Check} /></div>
          </div>

          <div class="card -mx-11 mt-24 grid h-117 grid-cols-3 items-center">
            {([[MapPin, 'Arrival in', arrival, true], [RouteIcon, 'Distance', distance, false], [Clock, 'ETA', eta, false]] as const).map(([Icon, label, value, red], i) => (
              <div class={`flex h-70 items-center justify-center gap-22 ${i ? 'border-l border-line' : ''}`}>
                <Icon class="size-44" />
                <span><span class="block text-[22px] text-muted">{label}</span><b class={`block text-[30px] ${red ? 'text-primary' : ''}`}>{value()}</b></span>
              </div>
            ))}
          </div>
          <Show when={step() === 0 && !track.latest?.provider}><p class="text-center text-muted">Waiting for your provider's location…</p></Show>

          <div class="card -mx-11 mt-26 flex h-157 items-center gap-22 px-18">
            <img src={`/img/car-${b.vehicle.color}.png`} alt="" class="h-110 w-182 rounded-[20px] object-cover" />
            <span class="min-w-0 flex-1"><b class="block text-[30px]">Your Booking</b><span class="block text-[23px] text-muted">{b.vehicle.make} {b.vehicle.model} ({b.vehicle.registration})</span><span class="block text-[23px] text-muted">{b.service?.name}</span></span>
            <button class="btn-outline-red h-56 w-176 rounded-full text-[23px] font-semibold" onClick={() => nav(`/booking/${b.id}`)}>View Details</button>
          </div>
          <Button kind="dark" class="-mx-11 mt-36 !h-89 !w-[calc(100%+0.22rem)]" onClick={() => nav(`/profile/support?booking=${b.id}`)}><Headset class="size-46" />Contact Support</Button>
        </>
      )}</Loaded>
    </div>
  );
}
