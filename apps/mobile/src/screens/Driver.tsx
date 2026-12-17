/** Provider interface (role-based area of the same app). */
import { A, useNavigate, useParams } from '@solidjs/router';
import { createSignal, For, onCleanup, Show } from 'solid-js';
import { Camera, MapPin, MessageCircleMore, Navigation, Phone } from 'lucide-solid';
import { DRIVER_STEPS, fmtDay, fmtTime, londonDate, money, type BookingStatus } from '@asapgo/shared';
import { api, reloadUser, signOut, upload, user } from '../lib/api';
import { asset } from '../lib/config';
import { pickPhoto, watchPosition } from '../lib/native';
import { errorText, notifyUser } from '../lib/store';
import type { Booking } from '../lib/types';
import { ServiceCard } from '../components/Booking';
import { Avatar, BackButton, Button, live, Loaded, Logo, Streaks } from '../components/ui';
import LiveMap from '../components/LiveMap';

const ACTIVE: BookingStatus[] = ['ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'FINAL_INSPECTION'];
const LABEL: Record<(typeof DRIVER_STEPS)[number], string> = { ON_THE_WAY: 'Start driving to customer', IN_PROGRESS: 'Arrived: start service', FINAL_INSPECTION: 'Begin final inspection', COMPLETED: 'Complete service' };
const NEXT: Partial<Record<BookingStatus, (typeof DRIVER_STEPS)[number]>> = { ACCEPTED: 'ON_THE_WAY', ON_THE_WAY: 'IN_PROGRESS', IN_PROGRESS: 'FINAL_INSPECTION', FINAL_INSPECTION: 'COMPLETED' };
const pretty = (s: string) => s.replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());

function Frame(props: { title: string; back?: boolean; children: any }) {
  return (
    <div class="screen">
      <Streaks />
      <div class="relative flex justify-center pt-20"><Show when={props.back}><BackButton class="absolute left-10 top-20" /></Show><Logo /></div>
      <h1 class="mt-20 text-center text-[42px] font-bold">{props.title}</h1>
      {props.children}
    </div>
  );
}
function DriverNav(props: { active: string }) {
  return (
    <div class="btn-dark mb-24 flex h-74 rounded-full">
      <For each={[['/driver', 'Jobs'], ['/driver/earnings', 'Earnings'], ['/driver/profile', 'Profile']] as const}>
        {([href, label]) => <A href={href} replace class={`flex flex-1 items-center justify-center rounded-full text-[26px] text-fg no-underline ${props.active === href ? 'btn-red' : ''}`}>{label}</A>}
      </For>
    </div>
  );
}

export function DriverHome() {
  const [jobs, { refetch }] = live(() => api<Booking[]>('/driver/jobs'), ['booking', 'notification']);
  const [tab, setTab] = createSignal<'jobs' | 'history'>('jobs');
  const online = () => !!user()?.driver?.online;
  const toggle = async () => {
    try { await api('/driver/online', { online: !online() }, 'PUT'); await reloadUser(); } catch (e) { notifyUser(errorText(e)); }
  };
  const list = (all: Booking[]) => {
    const done = (b: Booking) => ['COMPLETED', 'CANCELLED'].includes(b.status);
    const items = all.filter((b) => done(b) === (tab() === 'history'));
    return tab() === 'history' ? items.reverse() : items;
  };
  return (
    <Frame title={`Hi ${user()?.name.split(' ')[0] ?? ''}`}>
      <DriverNav active="/driver" />
      <button class={`card flex h-110 w-full items-center gap-24 px-30 text-left ${online() ? '!border-success' : ''}`} role="switch" aria-checked={online()} onClick={toggle}>
        <i class={`size-28 rounded-full ${online() ? 'bg-success shadow-[0_0_18px_#16c653]' : 'bg-line'}`} />
        <span class="flex-1"><b class="block text-[30px]">{online() ? 'You are online' : 'You are offline'}</b><span class="text-[22px] text-muted">{online() ? 'You are first in line for new jobs' : 'Go online to be prioritised'}</span></span>
        <b class="text-primary">{online() ? 'Go offline' : 'Go online'}</b>
      </button>
      <div class="mt-24 flex gap-16"><For each={[['jobs', 'Assigned'], ['history', 'History']] as const}>{([id, label]) => <button class={`h-64 rounded-full px-36 ${tab() === id ? 'btn-red' : 'btn-dark'}`} onClick={() => setTab(id)}>{label}</button>}</For></div>
      <Loaded res={jobs} retry={refetch}>{(all) => (
        <For each={list(all)} fallback={<div class="card mt-24 p-50 text-center text-muted">{tab() === 'jobs' ? 'No jobs assigned yet.' : 'No past jobs.'}</div>}>
          {(b) => (
            <A href={`/driver/job/${b.id}`} class={`card mt-22 block p-26 text-fg no-underline ${b.status === 'ASSIGNED' ? 'card-hot' : ''}`}>
              <div class="flex justify-between gap-16"><b class="text-[31px]">{b.service?.name}</b><span class="text-[22px] text-primary">{b.status === 'ASSIGNED' ? 'New: respond' : pretty(b.status)}</span></div>
              <p class="mb-0 mt-8 text-[24px]">{londonDate(new Date(b.startAt)) === londonDate(new Date()) ? 'Today' : fmtDay(b.startAt)} · {fmtTime(b.startAt)} · {b.reference}</p>
              <p class="m-0 text-[23px] text-muted">{b.customer.name} · {b.address.line1}, {b.address.postcode}</p>
            </A>
          )}
        </For>
      )}</Loaded>
    </Frame>
  );
}

export function DriverJob() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [job, { refetch, mutate }] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);
  const [me, setMe] = createSignal<{ lat: number; lng: number } | null>(null);
  const [gps, setGps] = createSignal('');
  const [photos, setPhotos] = createSignal<string[]>([]);
  const [busy, setBusy] = createSignal(false);
  const active = () => !!job.latest && ACTIVE.includes(job.latest.status);

  // Share this device's real position while the job is live and this screen is open.
  let stop: (() => void) | undefined;
  let starting = false;
  let lastSent = 0;
  const share = async () => {
    if (stop || starting) return;
    starting = true;
    try {
      stop = await watchPosition((p) => {
        setMe(p);
        if (!ACTIVE.includes(job.latest?.status as BookingStatus) || Date.now() - lastSent < 4000) return;
        lastSent = Date.now();
        const body = { ...p, bookingId: params.id };
        void api('/driver/location', body).catch(() => {});
      });
      setGps('');
    } catch (e) { setGps(errorText(e)); }
    starting = false;
  };
  const timer = setInterval(() => active() && !stop && !gps() && void share(), 1000);
  onCleanup(() => { clearInterval(timer); stop?.(); });

  const run = async (fn: () => Promise<any>) => {
    setBusy(true);
    try { await fn(); } catch (e) { notifyUser(errorText(e)); void refetch(); }
    setBusy(false);
  };
  const respond = (accept: boolean) => run(async () => {
    const r = await api(`/driver/jobs/${params.id}/respond`, { accept });
    if (accept) mutate(r);
    else { notifyUser('Job declined'); nav('/driver', { replace: true }); }
  });
  const advance = (status: string) => run(async () => {
    if (status === 'COMPLETED' && !confirm('Mark this service as completed?')) return;
    mutate(await api<Booking>(`/driver/jobs/${params.id}/progress`, { status, photos: photos() }));
    setPhotos([]);
  });
  const addPhoto = () => run(async () => {
    const blob = await pickPhoto();
    if (!blob) return;
    const url = await upload(blob);
    const s = job.latest!.status;
    // Before the job starts, photos are sent with the next status; during it, immediately.
    if (s === 'IN_PROGRESS' || s === 'FINAL_INSPECTION') mutate(await api<Booking>(`/driver/jobs/${params.id}/photos`, { photos: [url] }));
    else setPhotos([...photos(), url]);
  });

  return (
    <Frame title="Job details" back>
      <Loaded res={job} retry={refetch}>{(b) => (
        <>
          <p class="mt-0 text-center text-muted">{b.reference} · {pretty(b.status)}</p>
          <ServiceCard image={b.service?.imageUrl} name={b.service?.name} description={b.service?.description} minutes={b.durationMin} />
          <div class="card mt-22 flex items-center gap-22 p-26">
            <Avatar src={b.customer.avatarUrl} name={b.customer.name} />
            <span class="min-w-0 flex-1"><b class="block text-[29px]">{b.customer.name}</b><span class="block text-[22px] text-muted">{b.vehicle.color} {b.vehicle.make} {b.vehicle.model} · {b.vehicle.registration}</span><span class="text-[22px] text-muted">{fmtDay(b.startAt)} · {fmtTime(b.startAt)}</span></span>
            <a class="btn-red grid size-76 place-items-center rounded-full" href={`tel:${b.customer.phone}`} aria-label="Call customer"><Phone class="size-34" /></a>
            <button class="btn-red grid size-76 place-items-center rounded-full" aria-label="Chat with customer" onClick={() => nav(`/chat/${b.id}`)}><MessageCircleMore class="size-36" /></button>
          </div>
          <div class="card mt-22 p-24">
            <div class="flex items-center gap-18"><MapPin class="size-40 flex-none text-primary" /><span class="flex-1">{b.address.line1}, {b.address.city}, {b.address.postcode}</span></div>
            <div class="mt-18 h-340 overflow-hidden rounded-[20px]"><LiveMap class="size-full" theme="dark" center={b.address} destination={b.address} provider={me()} zoom={14} /></div>
            <Button kind="dark" class="mt-18 !h-84" onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${b.address.lat},${b.address.lng}&travelmode=driving`, '_blank')}><Navigation class="size-36" />Navigate</Button>
          </div>
          <Show when={active() && gps()}><Button kind="outline" class="mt-18 !h-76" onClick={() => { setGps(''); void share(); }}>Share my location</Button></Show>
          <Show when={active()}><p class={`text-center text-[22px] ${gps() ? 'text-primary' : 'text-success'}`}>{gps() || (me() ? 'Sharing your live location with the customer' : 'Getting your location…')}</p></Show>

          <Show when={active()}>
            <div class="card mt-12 p-24">
              <b class="block">{b.status === 'ACCEPTED' || b.status === 'ON_THE_WAY' ? 'Before photos' : 'Progress / after photos'}</b>
              <div class="mt-16 flex flex-wrap gap-14">
                <For each={[...b.history.flatMap((h) => h.photos), ...photos()]}>{(p) => <img src={asset(p)} alt="Job photo" class="size-150 rounded-[18px] object-cover" />}</For>
                <button class="flex size-150 flex-col items-center justify-center gap-8 rounded-[18px] border-[1.5px] border-dashed border-fg/60 bg-transparent text-[20px]" disabled={busy()} onClick={addPhoto}><Camera class="size-44" />Add photo</button>
              </div>
            </div>
          </Show>

          <Show when={b.status === 'ASSIGNED'}>
            <Button class="mt-30" busy={busy()} onClick={() => respond(true)}>Accept job</Button>
            <Button kind="dark" class="mt-18" disabled={busy()} onClick={() => respond(false)}>Reject</Button>
          </Show>
          <Show when={NEXT[b.status]}>{(next) => <Button class="mt-30" busy={busy()} onClick={() => advance(next())}>{LABEL[next()]}</Button>}</Show>
          <Show when={b.review}><div class="card mt-24 p-28"><b>Customer review: {b.review!.providerRating}/5</b><p class="mb-0 text-muted">{b.review!.text}</p></div></Show>
        </>
      )}</Loaded>
    </Frame>
  );
}

type Earnings = { todayPence: number; weekPence: number; totalPence: number; jobs: number; rating: number | null; payoutPercent: number; rows: { id: string; reference: string; service: string; completedAt: string; amountPence: number }[] };

export function DriverEarnings() {
  const [data, { refetch }] = live(() => api<Earnings>('/driver/earnings'), ['booking']);
  return (
    <Frame title="Earnings">
      <DriverNav active="/driver/earnings" />
      <Loaded res={data} retry={refetch}>{(d) => (
        <>
          <div class="grid grid-cols-3 gap-16">
            <For each={[['Today', d.todayPence], ['7 days', d.weekPence], ['All time', d.totalPence]] as const}>{([label, v]) => <div class="card p-24 text-center"><b class="block text-[34px] text-primary">{money(v)}</b><span class="text-[21px] text-muted">{label}</span></div>}</For>
          </div>
          <p class="text-center text-muted">{d.jobs} completed jobs · rating {d.rating?.toFixed(1) ?? '—'} · you receive {d.payoutPercent}% of the service price</p>
          <For each={d.rows}>{(r) => <div class="card mt-16 flex items-center justify-between p-24"><span><b class="block">{r.service}</b><span class="text-[21px] text-muted">{fmtDay(r.completedAt)} · {r.reference}</span></span><b>{money(r.amountPence)}</b></div>}</For>
        </>
      )}</Loaded>
    </Frame>
  );
}

export function DriverProfile() {
  return (
    <Frame title="Profile">
      <DriverNav active="/driver/profile" />
      <div class="card flex flex-col items-center p-40 text-center">
        <Avatar src={user()?.avatarUrl} name={user()?.name ?? '?'} class="size-180" />
        <b class="mt-20 text-[34px]">{user()?.name}</b>
        <span class="text-muted">{user()?.driver?.code} · {user()?.driver?.vehicleLabel}</span>
        <span class="text-muted">{user()?.email} · {user()?.phone}</span>
      </div>
      <Button kind="outline" class="mt-30" onClick={() => confirm('Log out?') && signOut()}>Log Out</Button>
    </Frame>
  );
}
