import { useNavigate } from '@solidjs/router';
import { createEffect, createSignal, For, Show } from 'solid-js';
import { ArrowRight, CalendarDays, Check, ChevronRight, Clock, LocateFixed, MapPin, X } from 'lucide-solid';
import { addressSchema, fmtDay, londonToUtc, PERIODS, type Period } from '@asapgo/shared';
import { api } from '../lib/api';
import { currentPosition } from '../lib/native';
import { draft, errorText, notifyUser, setDraft } from '../lib/store';
import type { Address } from '../lib/types';
import { activePeriod, SlotGrid, useDraftService, useSlots } from '../components/Booking';
import { BackButton, Button, live, Logo, Sheet, Streaks } from '../components/ui';
import LiveMap from '../components/LiveMap';

export default function Location() {
  const nav = useNavigate();
  const [addresses, { refetch }] = live(() => api<Address[]>('/addresses'));
  const service = useDraftServiceOptional();
  const duration = () => service()?.packages.find((p) => p.isDefault)?.durationMin ?? 60;
  const slots = useSlots(duration);
  const [period, setPeriod] = createSignal<Period | null>(null);
  const [sheet, setSheet] = createSignal(false);
  const [form, setForm] = createSignal({ label: 'Home', line1: '', city: 'London', postcode: '', lat: 51.5074, lng: -0.1278 });
  const [error, setError] = createSignal('');
  const [coverage, setCoverage] = createSignal<boolean | null>(null);

  const address = () => addresses.latest?.find((a) => a.id === draft.addressId) ?? addresses.latest?.[0];
  const current = () => activePeriod(slots() ?? [], period());
  const chosen = () => slots()?.find((s) => s.startMin === draft.startMin && s.available);
  createEffect(() => {
    const a = address();
    if (a) void api<{ covered: boolean }>(`/coverage?lat=${a.lat}&lng=${a.lng}`).then((r) => setCoverage(r.covered)).catch(() => setCoverage(null));
  });

  const locate = async () => {
    try {
      const p = await currentPosition();
      setForm({ ...form(), ...p, label: 'Current', line1: '', postcode: '' });
      notifyUser('Location found. Add the street address to save it.');
      setSheet(true);
    } catch (e) { notifyUser(errorText(e)); }
  };
  const save = async (e: Event) => {
    e.preventDefault();
    const parsed = addressSchema.safeParse(form());
    if (!parsed.success) return setError(parsed.error.issues[0]!.message);
    try {
      const a = await api<Address>('/addresses', parsed.data);
      setDraft({ addressId: a.id });
      await refetch();
      setSheet(false);
    } catch (err) { setError(errorText(err)); }
  };

  const ok = () => !!address() && coverage() !== false && !!chosen();
  const status = () => {
    if (!address()) return ['Add a service location', 'We need to know where your car is'];
    if (coverage() === false) return ['Not covered yet', 'We do not serve this address yet'];
    if (slots.loading) return ['Checking availability', 'One moment...'];
    if (!slots()?.some((s) => s.available)) return ['No providers free', 'Please pick another date'];
    if (!chosen()) return ['Service Available', 'Choose a time to continue'];
    return ['Service Available', 'Providers are available at your selected time'];
  };

  return (
    <div class="screen">
      <Streaks />
      <div class="relative h-267">
        <BackButton class="absolute left-9 top-29" />
        <div class="flex justify-center pt-38"><Logo class="w-164" /></div>
        <h1 class="m-0 mt-24 text-center text-[45px] font-bold">Location &amp; Availability</h1>
        <p class="m-0 mt-4 text-center text-[26px]">Confirm your service location and preferred time</p>
      </div>

      <div class="relative -mx-2 h-336 overflow-hidden rounded-[26px] border-[1.5px] border-line">
        <Show when={addresses.latest}>
          <LiveMap class="size-full" theme="dark" center={address() ?? { lat: 51.5074, lng: -0.1278 }} destination={address()} zoom={13} />
        </Show>
        <button class="round-btn absolute bottom-20 right-18 z-[500] size-80" aria-label="Use my current location" onClick={locate}><LocateFixed class="size-46" /></button>
      </div>

      <div class="card -mx-2 mt-18 flex h-114 items-center gap-32 px-34">
        <MapPin class="size-48 flex-none" />
        <span class="min-w-0 flex-1">
          <b class="block text-[30px]">Service Location</b>
          <span class="block truncate text-[23px]">{address() ? `${address()!.line1}, ${address()!.city}, UK, ${address()!.postcode}` : 'No address yet'}</span>
        </span>
        <button class="border-0 bg-transparent p-0 text-[25px] text-primary" onClick={() => setSheet(true)}>{address() ? 'Change' : 'Add'}</button>
      </div>

      <button class="card -mx-8 mt-30 flex h-88 w-[calc(100%+0.16rem)] items-center gap-30 !rounded-[30px] px-34 text-left" onClick={() => nav('/datetime')}>
        <CalendarDays class="size-44" /><b class="flex-1 text-[30px]">Select Date</b>
        <span class="text-[26px]">{fmtDay(londonToUtc(draft.date, 720))}</span><ChevronRight class="size-36" />
      </button>

      <div class="mt-30 flex items-center gap-30 pl-20"><Clock class="size-44" /><b class="text-[31px]">Select Time</b></div>
      <div class="btn-dark mx-18 mt-18 flex h-67 rounded-full">
        <For each={Object.keys(PERIODS) as Period[]}>
          {(p) => <button class={`flex-1 rounded-full text-[25px] ${current() === p ? 'btn-red' : 'border-0 bg-transparent'}`} onClick={() => setPeriod(p)}>{PERIODS[p].label}</button>}
        </For>
      </div>
      <div class="mx-12 mt-23">
        <Show when={slots()} fallback={<div class="flex h-175 items-center justify-center"><div class="spinner" /></div>}>
          <SlotGrid slots={slots()!} period={current()} height="h-78" />
        </Show>
      </div>

      <div class="card relative -mx-2 mt-24 flex h-142 items-center gap-18 overflow-hidden pl-30">
        <img src="/img/available-car.png" alt="" class="absolute right-0 top-0 h-full [mask-image:linear-gradient(90deg,transparent,#000_20%)]" />
        <span class={`grid size-48 flex-none place-items-center rounded-full text-white ${ok() || status()[0] === 'Service Available' ? 'bg-[#0ca30c]' : 'bg-primary'}`}>
          <Show when={status()[0] === 'Service Available'} fallback={<X class="size-30" stroke-width={4} />}><Check class="size-30" stroke-width={4} /></Show>
        </span>
        <span class="relative"><b class="block text-[30px]">{status()[0]}</b><span class="block text-[22px] text-muted">{status()[1]}</span></span>
      </div>

      <Button class="mt-60 !text-[34px]" disabled={!ok()} onClick={() => { setDraft({ addressId: address()!.id }); nav(draft.serviceId ? '/checkout' : '/services'); }}>
        Continue to Booking <ArrowRight class="size-40" />
      </Button>

      <Show when={sheet()}>
        <Sheet title="Service location" onClose={() => setSheet(false)}>
          <For each={addresses.latest}>
            {(a) => (
              <button class={`card mt-16 w-full p-24 text-left ${address()?.id === a.id ? 'card-hot' : ''}`} onClick={() => { setDraft({ addressId: a.id }); setSheet(false); }}>
                <b class="block">{a.label}</b><span class="text-[22px] text-muted">{a.line1}, {a.city} {a.postcode}</span>
              </button>
            )}
          </For>
          <h3 class="mb-0 mt-36 text-[28px]">New address</h3>
          <p class="m-0 text-[21px] text-muted">Tap the map to set the exact spot.</p>
          <div class="mt-16 h-260 overflow-hidden rounded-[22px]">
            <LiveMap class="size-full" theme="dark" center={{ lat: form().lat, lng: form().lng }} destination={{ lat: form().lat, lng: form().lng }} zoom={14} onPick={(p) => setForm({ ...form(), ...p })} />
          </div>
          <form onSubmit={save} novalidate>
            <For each={[['label', 'Label'], ['line1', 'Street address'], ['city', 'City'], ['postcode', 'Postcode']] as const}>
              {([k, label]) => <label class="field"><span>{label}</span><input name={k} value={form()[k]} onInput={(e) => setForm({ ...form(), [k]: e.currentTarget.value })} /></label>}
            </For>
            <Show when={error()}><p role="alert" class="text-primary">{error()}</p></Show>
            <Button type="submit" class="mt-30">Save address</Button>
          </form>
        </Sheet>
      </Show>
    </div>
  );
}

/** Location is also reachable from the home header, before a service is chosen. */
function useDraftServiceOptional() {
  return draft.serviceId ? useDraftService() : () => undefined;
}
