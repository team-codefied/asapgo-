/** Pieces shared by the booking screens. */
import { useNavigate } from '@solidjs/router';
import { createMemo, createResource, For, Show, type JSX } from 'solid-js';
import { Clock } from 'lucide-solid';
import { clock, PERIODS, type Period } from '@asapgo/shared';
import { api } from '../lib/api';
import { asset } from '../lib/config';
import { draft, setDraft } from '../lib/store';
import type { Service } from '../lib/types';
import { live } from './ui';

export type Slot = { startMin: number; period: Period; available: boolean };

/** Duration of the chosen service (drives availability). Sends the user back if nothing is chosen. */
export function useDraftService() {
  const nav = useNavigate();
  const [services] = live(async () => {
    const list = await api<Service[]>('/services');
    if (!list.some((s) => s.id === draft.serviceId)) nav('/services', { replace: true });
    return list;
  });
  return () => services()?.find((s) => s.id === draft.serviceId);
}

/** Bookable slots for the drafted date; refetches when the date or duration changes. */
export function useSlots(duration: () => number | undefined) {
  const key = createMemo(() => (duration() ? `${draft.date}|${duration()}` : ""));
  const [data] = createResource(key, async (k) => {
    if (!k) return [] as Slot[];
    const [date, minutes] = k.split("|");
    return (await api<{ slots: Slot[] }>(`/availability?date=${date}&durationMin=${minutes}`)).slots;
  });
  return data;
}

/** The period tab currently shown: follows the chosen time, else the first with space. */
export const activePeriod = (slots: Slot[], picked: Period | null): Period =>
  picked ?? slots.find((s) => s.startMin === draft.startMin)?.period ?? slots.find((s) => s.available)?.period ?? 'afternoon';

export function SlotGrid(props: { slots: Slot[]; period: Period; height: string }) {
  return (
    <div class="grid grid-cols-4 gap-x-20 gap-y-18">
      <For each={props.slots.filter((s) => s.period === props.period)}>
        {(s) => (
          <button class={`${props.height} rounded-[20px] text-[25px] font-medium ${draft.startMin === s.startMin && s.available ? 'btn-red' : 'btn-dark'} disabled:line-through`} disabled={!s.available} onClick={() => setDraft({ startMin: s.startMin })}>
            {clock(s.startMin)}
          </button>
        )}
      </For>
    </div>
  );
}

export function ServiceCard(props: { image?: string; name?: string; description?: string; minutes?: number; price?: string; badge?: JSX.Element; class?: string }) {
  return (
    <div class={`card flex h-182 items-center gap-23 pl-19 pr-26 ${props.class ?? ''}`}>
      <img src={asset(props.image)} alt="" class="h-151 w-231 flex-none rounded-[18px] object-cover" />
      <div class="min-w-0 flex-1">
        <b class="block text-[35px] leading-[42px]">{props.name}</b>
        <span class="block truncate text-[24px] text-muted">{props.description}</span>
        <div class="mt-12 flex items-center">
          <Clock class="mr-14 size-32" /><span class="flex-1 text-[25px]">{props.minutes} mins</span>
          <Show when={props.price}><b class="text-[41px] text-primary">{props.price}</b></Show>
          {props.badge}
        </div>
      </div>
    </div>
  );
}

export const periodLabel = (p: Period) => `${clock(PERIODS[p].from).replace(/^0/, '')} – ${clock(PERIODS[p].to)}`;
