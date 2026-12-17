import { useNavigate } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, Moon, Sun } from 'lucide-solid';
import { clock, fmtDay, londonDate, londonToUtc, PERIODS, type Period } from '@asapgo/shared';
import { draft, setDraft } from '../lib/store';
import { activePeriod, periodLabel, SlotGrid, useDraftService, useSlots } from '../components/Booking';
import { BackButton, Button, Logo, Streaks } from '../components/ui';

const MAX_DAYS = 60;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const at = (date: string) => new Date(`${date}T12:00:00Z`);

export default function DateTime() {
  const nav = useNavigate();
  const service = useDraftService();
  const duration = () => service()?.packages.find((p) => p.isDefault)?.durationMin;
  const slots = useSlots(duration);
  const [period, setPeriod] = createSignal<Period | null>(null);
  const [month, setMonth] = createSignal(draft.date.slice(0, 7));
  const today = londonDate(new Date());
  const last = iso(new Date(at(today).getTime() + MAX_DAYS * 86400_000));
  const current = () => activePeriod(slots() ?? [], period());
  const chosen = () => slots()?.find((s) => s.startMin === draft.startMin && s.available);

  /** Six weeks starting on the Monday on or before the 1st. */
  const days = () => {
    const first = at(`${month()}-01`);
    const start = first.getTime() - ((first.getUTCDay() + 6) % 7) * 86400_000;
    return Array.from({ length: 42 }, (_, i) => iso(new Date(start + i * 86400_000)));
  };
  const shift = (n: number) => { const d = at(`${month()}-01`); d.setUTCMonth(d.getUTCMonth() + n); setMonth(iso(d).slice(0, 7)); };

  return (
    <div class="screen">
      <Streaks />
      <div class="relative h-243">
        <BackButton class="absolute left-8 top-27" />
        <div class="flex justify-center pt-22"><Logo class="w-164" /></div>
        <h1 class="m-0 mt-22 text-center text-[47px] font-bold">Select Date &amp; Time</h1>
        <p class="m-0 mt-4 text-center text-[25px]">Choose a convenient date and time for your car wash</p>
      </div>

      <div class="card card-hot -mx-1 h-488 !bg-none bg-surface px-27 pt-14">
        <div class="flex h-64 items-center justify-between border-b border-line px-20 pb-10">
          <button class="border-0 bg-transparent p-0 disabled:opacity-20" aria-label="Previous month" disabled={month() <= today.slice(0, 7)} onClick={() => shift(-1)}><ChevronLeft class="size-42" /></button>
          <b class="text-[34px]">{new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at(`${month()}-01`))}</b>
          <button class="border-0 bg-transparent p-0 disabled:opacity-20" aria-label="Next month" disabled={month() >= last.slice(0, 7)} onClick={() => shift(1)}><ChevronRight class="size-42" /></button>
        </div>
        <div class="grid grid-cols-7 pt-20 text-center">
          <For each={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']}>{(d) => <span class="h-48 text-[24px]">{d}</span>}</For>
          <For each={days()}>
            {(d) => {
              const off = () => d < today || d > last;
              return (
                <button
                  class={`mx-auto h-52.5 w-72 rounded-[14px] border-0 bg-transparent p-0 text-[28px] !opacity-100 ${draft.date === d ? '!bg-primary font-bold text-white' : ''} ${off() || !d.startsWith(month()) ? 'text-fg/40' : ''}`}
                  disabled={off()} aria-pressed={draft.date === d} aria-label={d}
                  onClick={() => { setDraft({ date: d, startMin: null }); setMonth(d.slice(0, 7)); }}>
                  {Number(d.slice(8))}
                </button>
              );
            }}
          </For>
        </div>
      </div>

      <div class="mt-38 flex items-center justify-between px-13">
        <b class="text-[34px]">Select Time</b>
        <span class="flex items-center gap-18 text-[22px]"><Clock class="size-34" />Service Duration: ~{duration() ?? '–'} mins</span>
      </div>
      <div class="-mx-5 mt-22 grid grid-cols-3 gap-12">
        <For each={Object.keys(PERIODS) as Period[]}>
          {(p) => (
            <button class={`flex h-130 flex-col items-center justify-center gap-2 rounded-[26px] ${current() === p ? 'btn-red' : 'btn-dark'}`} onClick={() => setPeriod(p)}>
              <Show when={p !== 'evening'} fallback={<Moon class="size-34" />}><Sun class="size-34" /></Show>
              <b class="text-[25px]">{PERIODS[p].label}</b>
              <span class="text-[19px]">{periodLabel(p)}</span>
            </button>
          )}
        </For>
      </div>
      <div class="-mx-5 mt-30">
        <Show when={slots()} fallback={<div class="flex h-160 items-center justify-center"><div class="spinner" /></div>}>
          <SlotGrid slots={slots()!} period={current()} height="h-70" />
        </Show>
      </div>

      <div class="card relative -mx-4 mt-42 h-221 overflow-hidden px-35 pt-22">
        <img src="/img/selection-car.png" alt="" class="absolute right-0 top-0 h-full [mask-image:linear-gradient(90deg,transparent,#000_20%)]" />
        <div class="relative w-382">
          <b class="block text-[34px]">Your Selection</b>
          <div class="mt-18 flex items-center gap-30 border-b border-line pb-16 text-[28px]"><CalendarDays class="ml-6 size-42 text-primary" />{fmtDay(londonToUtc(draft.date, 720))}</div>
          <div class="mt-16 flex items-center gap-30 text-[28px]"><Clock class="ml-6 size-42 text-primary" />{chosen() ? clock(chosen()!.startMin) : 'Choose a time'}</div>
        </div>
      </div>

      <Button class="mt-52 !text-[34px]" disabled={!chosen()} onClick={() => nav(draft.addressId ? '/checkout' : '/location')}>Continue <ArrowRight class="size-40" /></Button>
    </div>
  );
}
