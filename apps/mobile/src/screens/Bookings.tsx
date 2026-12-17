import { useNavigate, useSearchParams } from '@solidjs/router';
import { For, Show } from 'solid-js';
import { CalendarDays, Check, ChevronRight, Clock, Star, X } from 'lucide-solid';
import { fmtDay, fmtTime, money } from '@asapgo/shared';
import { api } from '../lib/api';
import { asset } from '../lib/config';
import type { Booking } from '../lib/types';
import { Header, live, Loaded, TabBar } from '../components/ui';

export const bucket = (b: Booking) => (b.status === 'COMPLETED' ? 'completed' : b.status === 'CANCELLED' ? 'cancelled' : 'upcoming');

export default function Bookings() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams<{ tab?: string }>();
  const [bookings, { refetch }] = live(() => api<Booking[]>('/bookings'), ['booking']);
  const tab = () => params.tab ?? 'all';
  const count = (id: string) => (bookings.latest ?? []).filter((b) => id === 'all' || bucket(b) === id).length;
  const list = (all: Booking[]) => all.filter((b) => tab() === 'all' || bucket(b) === tab());

  return (
    <div class="screen has-tabs">
      <Header title="Booking History" subtitle="View and manage all your past and upcoming bookings" />
      <div class="btn-dark -mx-17 mt-30 flex h-74 rounded-full">
        <For each={[['all', 'All', 1], ['upcoming', 'Upcoming', 1.2], ['completed', 'Completed', 1.25], ['cancelled', 'Cancelled', 1.2]] as const}>
          {([id, label, grow]) => <button style={{ flex: grow }} class={`rounded-full text-[22px] ${tab() === id ? 'btn-red font-semibold' : 'border-0 bg-transparent'}`} onClick={() => setParams({ tab: id }, { replace: true })}>{label} ({count(id)})</button>}
        </For>
      </div>
      <Loaded res={bookings} retry={refetch}>{(all) => (
        <div class="-mx-13 mt-32 flex flex-col gap-24">
          <For each={list(all)} fallback={<div class="card p-50 text-center text-muted">No bookings here yet.</div>}>
            {(b) => (
              <article class="card cursor-pointer" onClick={() => nav(`/booking/${b.id}`)}>
                <div class="flex gap-19 p-14">
                  <img src={asset(b.service?.imageUrl)} alt="" class="h-135 w-187 flex-none rounded-[18px] object-cover" />
                  <div class="min-w-0 flex-1 pt-2">
                    <div class="flex items-start justify-between gap-10">
                      <div class="min-w-0">
                        <h2 class="m-0 truncate text-[30px] font-bold">{b.service?.name}</h2>
                        <p class="m-0 text-[23px] text-muted">{b.vehicle.make} {b.vehicle.model} ({b.vehicle.registration})</p>
                      </div>
                      <Show when={bucket(b) === 'completed'}><span class="flex h-44 flex-none items-center gap-8 rounded-full border-[1.5px] border-success/50 bg-success/25 px-16 text-[21px]"><Check class="size-22" stroke-width={3} />Completed</span></Show>
                      <Show when={bucket(b) === 'upcoming'}><span class="flex h-44 flex-none items-center gap-8 rounded-full border-[1.5px] border-info/60 bg-info/30 px-16 text-[21px]"><CalendarDays class="size-22" />Upcoming</span></Show>
                      <Show when={bucket(b) === 'cancelled'}><span class="flex h-44 flex-none items-center gap-8 rounded-full border-[1.5px] border-line bg-fg/10 px-16 text-[21px]"><X class="size-24" />Cancelled</span></Show>
                    </div>
                    <div class="mt-14 flex items-center gap-10 whitespace-nowrap text-[21px]">
                      <CalendarDays class="size-30" /><span class="mr-18">{fmtDay(b.startAt)}</span><Clock class="size-30" /><span class="flex-1">{fmtTime(b.startAt)}</span>
                      <b class={`text-[27px] ${b.status === 'CANCELLED' ? 'text-muted line-through' : ''}`}>{money(b.totalPence)}</b>
                    </div>
                  </div>
                  <ChevronRight class="-mr-4 size-32 flex-none self-center" />
                </div>
                <Show when={b.status === 'COMPLETED'}>
                  <div class="mx-14 mb-12 flex h-62 items-center border-t border-line pt-8">
                    <Show when={b.review} fallback={<span class="flex-1 pl-20 text-[22px] text-muted">How was your service?</span>}>
                      <Star class="ml-24 size-34 text-warning" fill="currentColor" />
                      <b class="ml-12 border-r border-line pr-26 text-[23px]">{b.review!.serviceRating.toFixed(1)}</b>
                      <span class="min-w-0 flex-1 truncate pl-26 text-[22px]">“{b.review!.text}”</span>
                    </Show>
                    <button class="btn-outline-red h-46 w-181 rounded-full text-[22px]" onClick={(e) => { e.stopPropagation(); nav(`/review/${b.id}`); }}>{b.review ? 'View Review' : 'Rate Service'}</button>
                  </div>
                </Show>
              </article>
            )}
          </For>
        </div>
      )}</Loaded>
      <TabBar active="/bookings" variant="history" />
    </div>
  );
}
