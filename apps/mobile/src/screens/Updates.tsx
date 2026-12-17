import { useNavigate, useParams } from '@solidjs/router';
import { For, Show } from 'solid-js';
import { Ban, Check, Clock, ClipboardList, Headset, Hourglass, MapPin } from 'lucide-solid';
import { WashCar } from '../components/icons';
import { fmtDay, fmtTime, type BookingStatus } from '@asapgo/shared';
import { api } from '../lib/api';
import { asset } from '../lib/config';
import type { Booking } from '../lib/types';
import { Button, Header, live, Loaded } from '../components/ui';

export default function Updates() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, { refetch }] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);

  const steps = (b: Booking) => {
    const name = b.driver?.name ?? 'Your provider';
    const first = name.split(' ')[0];
    const reached = (s: BookingStatus[]) => [...b.history].reverse().find((h) => s.includes(h.status));
    const order: BookingStatus[] = ['PENDING_PAYMENT', 'CONFIRMED', 'ASSIGNED', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'FINAL_INSPECTION', 'COMPLETED'];
    const now = order.indexOf(b.status);
    const list = [
      ['Booking Confirmed', 'Your service has been scheduled.', reached(['CONFIRMED']), 1],
      ['Provider Assigned', b.driver ? `${name} is assigned to your booking.` : 'We are finding your provider.', reached(['ASSIGNED', 'ACCEPTED']), 2],
      ['Provider On the Way', `${first} is on the way to your location.`, reached(['ON_THE_WAY']), 4],
      ['Service In Progress', 'Your car is now being serviced.', reached(['IN_PROGRESS']), 5],
      ['Final Inspection', 'Quality check and finishing touches.', reached(['FINAL_INSPECTION']), 6],
      ['Service Completed', b.status === 'COMPLETED' ? 'Your service is complete.' : 'Your service will be marked as complete.', reached(['COMPLETED']), 7],
    ] as const;
    // The newest reached step is "live" while the job is still running.
    const liveIndex = b.status === 'COMPLETED' || b.status === 'CANCELLED' ? -1 : list.reduce((acc, s, i) => (now >= s[3] ? i : acc), -1);
    return list.map(([title, text, entry, rank], i) => ({
      title, text, time: entry?.createdAt, live: i === liveIndex, done: now >= rank && i !== liveIndex,
      photos: title === 'Service In Progress' ? b.history.filter((h) => ['IN_PROGRESS', 'FINAL_INSPECTION', 'COMPLETED'].includes(h.status)).flatMap((h) => h.photos) : [],
    }));
  };

  return (
    <div class="screen">
      <Header title="Service Updates" subtitle="Get real-time updates on your booked service" />
      <Loaded res={booking} retry={refetch}>{(b) => (
        <>
          <div class="card -mx-8 mt-22 flex h-184 items-center gap-23 pl-19 pr-18">
            <img src={asset(b.service?.imageUrl)} alt="" class="h-147 w-216 flex-none rounded-[18px] object-cover" />
            <div class="min-w-0 flex-1">
              <b class="block text-[35px]">{b.service?.name}</b>
              <span class="block truncate text-[23px]">{b.service?.description}</span>
              <div class="mt-10 flex items-center gap-14"><Clock class="size-32" /><span class="flex-1 text-[25px]">{b.durationMin} mins</span>
                <span class={`flex h-48 items-center gap-10 rounded-full border-[1.5px] px-16 text-[22px] ${b.status === 'COMPLETED' ? 'border-success text-success' : 'border-primary text-primary'}`}>
                  <i class="size-16 rounded-full bg-current" />{b.status === 'COMPLETED' ? 'Completed' : b.status === 'CANCELLED' ? 'Cancelled' : ['IN_PROGRESS', 'FINAL_INSPECTION'].includes(b.status) ? 'In Progress' : 'Scheduled'}
                </span>
              </div>
            </div>
          </div>

          <ol class="card relative -mx-8 mb-0 mt-24 list-none py-4 pl-0 pr-0">
            <For each={steps(b)}>
              {(s, i) => (
                <li class="relative">
                  <Show when={i() < 5}><span class="absolute bottom-[-54px] left-45 top-54 w-5 bg-line" /></Show>
                  <span class={`absolute left-23 top-30 z-10 grid size-48 place-items-center rounded-full ${s.done ? 'bg-[#0ca30c] text-white' : s.live ? 'bg-primary text-white shadow-[0_0_20px_#f60613]' : 'border-[3px] border-fg/60 bg-surface'}`}>
                    <Show when={s.done}><Check class="size-32" stroke-width={3.5} /></Show>
                    <Show when={s.live}><i class="size-18 rounded-full bg-white" /></Show>
                    <Show when={!s.done && !s.live && i() === 5}><Ban class="size-48" stroke-width={1.6} /></Show>
                  </span>
                  <div class={`flex min-h-108 items-center gap-28 ${s.live ? 'card-hot ml-46 rounded-[20px] pl-56 pr-20' : 'ml-104 border-b border-line pr-18 last:border-0'}`}>
                    <Show when={s.live || i() >= 4}>{i() === 4 ? <Hourglass class="size-44 flex-none" /> : <WashCar class="size-52 flex-none" />}</Show>
                    <span class={`min-w-0 flex-1 ${!s.done && !s.live ? 'opacity-75' : ''}`}><b class="block text-[29px]">{s.title}</b><span class="block text-[22px] text-muted">{s.text}</span></span>
                    <Show when={s.time}>
                      <span class="flex flex-none flex-col items-end text-[21px]">
                        <Show when={s.live} fallback={<span>{fmtDay(s.time!, false)}</span>}><span class="mb-4 flex items-center gap-8 rounded-full border border-primary px-16 text-[20px]"><i class="size-12 rounded-full bg-primary" />Live</span></Show>
                        <span>{fmtTime(s.time!)}</span>
                      </span>
                    </Show>
                  </div>
                  <Show when={s.photos.length}>
                    <div class="ml-82 mr-8 flex gap-16 overflow-x-auto border-b border-line py-22">
                      <For each={s.photos}>{(p) => <span><img src={asset(p)} alt="Progress photo" class="h-161 w-211 flex-none rounded-[20px] border border-line object-cover" /></span>}</For>
                    </div>
                  </Show>
                </li>
              )}
            </For>
          </ol>

          <div class="-mx-8 mt-33 grid grid-cols-[1.19fr_1fr] gap-24">
            <Button kind="dark" class="!h-97 !rounded-[30px] !text-[25px]" onClick={() => nav(`/booking/${b.id}`)}><ClipboardList class="size-42" />View Service Details</Button>
            <Button kind="dark" class="!h-97 !rounded-[30px] !text-[25px]" onClick={() => nav(`/tracking/${b.id}`)}><MapPin class="size-44" />Track Provider</Button>
          </div>
          <Show when={b.status === 'COMPLETED' && !b.review}><Button class="mt-24" onClick={() => nav(`/review/${b.id}`)}>Rate your service</Button></Show>
          <Button kind={b.status === 'COMPLETED' && !b.review ? 'dark' : 'red'} class="-mx-2 mt-39 !h-98 !w-[calc(100%+0.04rem)]" onClick={() => nav(`/profile/support?booking=${b.id}`)}><Headset class="size-48" />Contact Support</Button>
        </>
      )}</Loaded>
    </div>
  );
}
