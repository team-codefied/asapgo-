import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { ArrowRight, Check, Pencil, Plus, Trash2 } from 'lucide-solid';
import { VEHICLE_TYPES, vehicleSchema } from '@asapgo/shared';
import { api } from '../lib/api';
import { draft, errorText, notifyUser, setDraft } from '../lib/store';
import type { Vehicle } from '../lib/types';
import { BackButton, Button, live, Loaded, Logo, Sheet, Streaks } from '../components/ui';

const blank = { make: '', model: '', year: String(new Date().getFullYear()), registration: '', type: 'Saloon', color: 'white' };

export default function Vehicles() {
  const nav = useNavigate();
  const [params] = useSearchParams<{ add?: string; book?: string }>();
  const booking = () => !!params.book && !!draft.serviceId;
  const [vehicles, { refetch, mutate }] = live(() => api<Vehicle[]>('/vehicles'));
  const [editing, setEditing] = createSignal<string | null>(params.add ? 'new' : null);
  const [form, setForm] = createSignal(blank);
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const selected = () => (vehicles.latest?.find((v) => v.id === draft.vehicleId) ?? vehicles.latest?.find((v) => v.isPrimary) ?? vehicles.latest?.[0])?.id;

  const open = (v?: Vehicle) => {
    setForm(v ? { make: v.make, model: v.model, year: String(v.year), registration: v.registration, type: v.type, color: v.color } : blank);
    setError('');
    setEditing(v?.id ?? 'new');
  };
  const save = async (e: Event) => {
    e.preventDefault();
    const parsed = vehicleSchema.safeParse(form());
    if (!parsed.success) return setError(parsed.error.issues[0]!.message);
    setBusy(true);
    try {
      const id = editing()!;
      const v = await api<Vehicle>(id === 'new' ? '/vehicles' : `/vehicles/${id}`, parsed.data, id === 'new' ? 'POST' : 'PUT');
      setDraft({ vehicleId: v.id });
      setEditing(null);
      await refetch();
    } catch (err) { setError(errorText(err)); }
    setBusy(false);
  };
  const act = async (fn: () => Promise<Vehicle[]>) => {
    try { mutate(await fn()); setEditing(null); } catch (e) { notifyUser(errorText(e)); }
  };
  const proceed = () => {
    setDraft({ vehicleId: selected()! });
    nav(booking() ? '/location' : '/home');
  };
  const current = () => vehicles.latest?.find((v) => v.id === editing());

  return (
    <div class="screen">
      <Streaks />
      <div class="relative h-477">
        <Logo class="absolute left-106 top-44 w-150" />
        <BackButton class="absolute left-10 top-156" />
        <h1 class="absolute inset-x-0 top-144 m-0 text-center text-[47px] font-bold">Select Vehicle</h1>
        <p class="absolute inset-x-0 top-204 m-0 text-center text-[25px]">{booking() ? 'Choose a vehicle for your service' : 'Manage your saved vehicles'}</p>
        <img src="/img/hero-vehicle.png" alt="" class="absolute left-80 top-236 w-582 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent),linear-gradient(180deg,transparent,#000_12%)] [mask-composite:intersect]" />
      </div>
      <Loaded res={vehicles} retry={refetch} empty="No vehicles yet. Add one to book a service.">{(items) => (
        <div class="-mx-5 flex flex-col gap-23">
          <For each={items}>
            {(v) => (
              <div role="button" tabindex="0" class={`card flex items-center gap-25 pl-30 pr-35 ${selected() === v.id ? 'card-hot h-179' : 'h-164'}`} onClick={() => setDraft({ vehicleId: v.id })}>
                <img src={`/img/car-${v.color}.png`} alt="" class="w-240 flex-none object-contain mix-blend-lighten [mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent),linear-gradient(0deg,transparent,#000_9%,#000_91%,transparent)] [mask-composite:intersect]" />
                <span class="min-w-0 flex-1">
                  <b class="block text-[34px] leading-[40px]">{v.make} {v.model}</b>
                  <span class="block text-[30px] text-muted">{v.registration}</span>
                  <Show when={v.isPrimary}><span class="mt-4 inline-block rounded-full bg-primary px-27 text-[20px] leading-[38px] text-white">Primary</span></Show>
                </span>
                <Show when={!booking()}>
                  <button class="round-btn size-64" aria-label={`Edit ${v.make} ${v.model}`} onClick={(e) => { e.stopPropagation(); open(v); }}><Pencil class="size-30" /></button>
                </Show>
                <Show when={selected() === v.id} fallback={<span class="size-50 flex-none rounded-full border-[3px] border-fg/80" />}>
                  <span class="grid size-57 flex-none place-items-center rounded-full bg-primary text-white"><Check class="size-36" stroke-width={3.5} /></span>
                </Show>
              </div>
            )}
          </For>
        </div>
      )}</Loaded>
      <button class="card -mx-7 mt-45 flex h-118 w-[calc(100%+0.14rem)] items-center justify-center gap-36 !rounded-[34px] text-[33px] font-semibold" onClick={() => open()}>
        <Plus class="size-52" /> Add New Vehicle
      </button>
      <Button class="mx-7 mt-75 !h-104 !w-[calc(100%-0.14rem)] !text-[34px]" disabled={!selected()} onClick={proceed}>{booking() ? 'Continue' : 'Done'} <ArrowRight class="size-40" /></Button>

      <Show when={editing()}>
        <Sheet title={editing() === 'new' ? 'Add vehicle' : 'Edit vehicle'} onClose={() => setEditing(null)}>
          <form onSubmit={save} novalidate>
            <For each={[['make', 'Make'], ['model', 'Model'], ['year', 'Year'], ['registration', 'Registration number']] as const}>
              {([key, label]) => (
                <label class="field"><span>{label}</span>
                  <input name={key} inputmode={key === 'year' ? 'numeric' : 'text'} value={form()[key]} onInput={(e) => setForm({ ...form(), [key]: e.currentTarget.value })} />
                </label>
              )}
            </For>
            <label class="field"><span>Vehicle type</span>
              <select value={form().type} onChange={(e) => setForm({ ...form(), type: e.currentTarget.value })}><For each={VEHICLE_TYPES}>{(t) => <option selected={t === form().type}>{t}</option>}</For></select>
            </label>
            <label class="field"><span>Colour</span>
              <select onChange={(e) => setForm({ ...form(), color: e.currentTarget.value })}><For each={['white', 'black', 'silver', 'blue']}>{(t) => <option selected={t === form().color}>{t}</option>}</For></select>
            </label>
            <Show when={error()}><p role="alert" class="text-primary">{error()}</p></Show>
            <Button type="submit" class="mt-30" busy={busy()}>Save vehicle</Button>
          </form>
          <Show when={current()}>
            {(v) => (
              <div class="mt-20 flex gap-16">
                <Show when={!v().isPrimary}><Button kind="dark" class="!h-80 !text-[25px]" onClick={() => act(() => api(`/vehicles/${v().id}/primary`, {}))}>Set as primary</Button></Show>
                <Button kind="outline" class="!h-80 !text-[25px]" onClick={() => confirm('Delete this vehicle?') && act(() => api(`/vehicles/${v().id}`, undefined, 'DELETE'))}><Trash2 class="size-30" /> Delete</Button>
              </div>
            )}
          </Show>
        </Sheet>
      </Show>
    </div>
  );
}
