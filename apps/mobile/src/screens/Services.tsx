import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { ArrowRight, ChevronRight, Clock, Search, Star } from 'lucide-solid';
import { money } from '@asapgo/shared';
import { api } from '../lib/api';
import { asset } from '../lib/config';
import { errorText, newKey, notifyUser, resetDraft } from '../lib/store';
import type { Service } from '../lib/types';
import { Button, live, Loaded, Logo, Sheet, TabBar } from '../components/ui';

type Plan = { id: string; name: string; description: string; pricePence: number; washesPerMonth: number };
type Sub = { id: string; planId: string; status: string; washesLeft: number };
const base = (s: Service) => s.packages.find((p) => p.isDefault) ?? s.packages[0]!;

export default function Services() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams<{ service?: string; tab?: string }>();
  const [services, { refetch }] = live(() => api<Service[]>('/services'));
  const [plans] = live(() => api<Plan[]>('/plans'));
  const [subs, { refetch: reloadSubs }] = live(() => api<Sub[]>('/subscriptions'));
  const [searching, setSearching] = createSignal(false);
  const [query, setQuery] = createSignal('');
  const [category, setCategory] = createSignal('All');
  const [addons, setAddons] = createSignal<string[]>([]);
  const [busy, setBusy] = createSignal('');
  const tab = () => (params.tab === 'plans' ? 'plans' : 'once');
  const selected = () => services()?.find((s) => s.id === params.service);
  const list = () => (services() ?? []).filter((s) => (query() || category() !== 'All' ? true : s.featured))
    .filter((s) => (category() === 'All' || s.category === category()) && `${s.name} ${s.description}`.toLowerCase().includes(query().toLowerCase()));

  const book = (s: Service) => {
    resetDraft({ serviceId: s.id, addonIds: addons() });
    nav('/vehicles?book=1');
  };
  const subscribe = async (p: Plan) => {
    if (!confirm(`Sandbox payment: subscribe to ${p.name} for ${money(p.pricePence)} per month?`)) return;
    setBusy(p.id);
    try {
      await api('/subscriptions', { planId: p.id, method: 'card', token: 'tok_sandbox_ok', idempotencyKey: newKey() });
      notifyUser(`${p.name} is active`);
      await reloadSubs();
    } catch (e) { notifyUser(errorText(e)); }
    setBusy('');
  };

  return (
    <div class="screen has-tabs">
      <header class="relative h-168">
        <Logo class="absolute left-16 top-18" />
        <button class="round-btn absolute right-8 top-19 size-74" aria-label="Search services" onClick={() => { setSearching(!searching()); setQuery(''); }}><Search class="size-38" /></button>
        <h1 class="absolute inset-x-0 top-48 m-0 text-center text-[42px] font-bold">Our Services</h1>
        <p class="absolute inset-x-0 top-101 m-0 text-center text-[25px] text-fg/90">Choose a service that suits your needs</p>
      </header>
      <Show when={searching()}>
        <div class="field !mt-0 mb-20"><input type="search" placeholder="Search services" autofocus onInput={(e) => setQuery(e.currentTarget.value)} /></div>
        <div class="mb-20 flex gap-12"><For each={['All', 'Car Wash', 'Detailing', 'Maintenance']}>{(c) => <button class={`h-58 rounded-full px-22 text-[22px] ${category() === c ? 'btn-red' : 'btn-dark'}`} onClick={() => setCategory(c)}>{c}</button>}</For></div>
      </Show>

      <div class="btn-dark mx-12 flex h-74 rounded-full">
        <For each={[['once', 'One-Time Service'], ['plans', 'Subscription Plans']] as const}>
          {([id, label]) => <button class={`flex-1 rounded-full text-[28px] font-semibold ${tab() === id ? 'btn-red' : 'border-0 bg-transparent'}`} onClick={() => setParams({ tab: id })}>{label}</button>}
        </For>
      </div>

      <Show when={tab() === 'once'} fallback={
        <Loaded res={plans} empty="No plans available">{(items) => (
          <For each={items}>{(p) => {
            const sub = () => subs()?.find((s) => s.planId === p.id && s.status === 'ACTIVE');
            return (
              <div class={`card mt-24 p-32 ${sub() ? 'card-hot' : ''}`}>
                <div class="flex justify-between gap-20"><b class="text-[34px]">{p.name}</b><b class="text-[34px] text-primary">{money(p.pricePence, false)}<small class="text-[22px]">/mo</small></b></div>
                <p class="text-muted">{p.description}</p>
                <Show when={sub()} fallback={<Button class="!h-78 !text-[27px]" busy={busy() === p.id} onClick={() => subscribe(p)}>Subscribe</Button>}>
                  <div class="flex items-center justify-between">
                    <span class="text-success">Active · {sub()!.washesLeft} of {p.washesPerMonth} washes left</span>
                    <button class="btn-dark h-60 rounded-full px-28" onClick={async () => { if (confirm('Cancel this subscription?')) { await api(`/subscriptions/${sub()!.id}/cancel`, {}).catch((e) => notifyUser(errorText(e))); await reloadSubs(); } }}>Cancel</button>
                  </div>
                </Show>
              </div>
            );
          }}</For>
        )}</Loaded>
      }>
        <Loaded res={services} retry={refetch}>{() => (
          <div class="mt-37 flex flex-col gap-17">
            <For each={list()} fallback={<p class="text-center text-muted">No services match your search.</p>}>
              {(s) => (
                <button class={`card relative flex h-170 w-full items-center gap-34 p-0 pl-20 text-left ${s.popular ? 'card-hot' : ''}`} onClick={() => { setAddons([]); setParams({ service: s.id }); }}>
                  <img src={asset(s.listImageUrl ?? s.imageUrl)} alt="" class="h-148 w-227 flex-none rounded-[18px] object-cover" />
                  <span class="min-w-0 flex-1">
                    <b class="block text-[33px] leading-[40px]">{s.name}</b>
                    <span class="block truncate text-[22px] text-muted">{s.description}</span>
                    <span class="mt-12 flex items-center"><Clock class="mr-12 size-32" /><span class="w-171 text-[26px]">{base(s).durationMin} mins</span><b class="text-[34px] text-primary">{money(base(s).pricePence, false)}</b></span>
                  </span>
                  <span class="round-btn mr-22 size-54 self-center !border-0"><ChevronRight class="size-34" /></span>
                  <Show when={s.popular}><span class="absolute -right-2 -top-2 flex h-42 items-center gap-8 rounded-[0_24px] bg-primary px-18 text-[19px] text-white"><Star class="size-20" fill="currentColor" />Most Popular</span></Show>
                </button>
              )}
            </For>
            <div class="relative h-245 overflow-hidden rounded-[26px] border-[1.5px] border-line bg-black text-white">
              <img src="/img/plans-car.png" alt="" class="absolute right-0 top-0 h-full [mask-image:linear-gradient(90deg,transparent,#000_20%)]" />
              <div class="relative pl-40 pt-26">
                <b class="block text-[42px] italic">Keep It Fresh</b>
                <p class="m-0 mt-4 text-[25px] leading-[30px]">Save more with our<br />Subscription Plans</p>
                <button class="btn-red mt-14 flex h-60 items-center gap-14 rounded-full px-30 text-[25px]" onClick={() => setParams({ tab: 'plans' })}>View Plans <ArrowRight class="size-28" /></button>
              </div>
            </div>
          </div>
        )}</Loaded>
      </Show>

      <Show when={selected()}>
        {(s) => (
          <Sheet title={s().name} onClose={() => setParams({ service: undefined })}>
            <img src={asset(s().imageUrl)} alt="" class="mt-20 h-300 w-full rounded-[24px] object-cover" />
            <p class="text-muted">{s().longText}</p>
            <For each={s().packages}>{(p) => <div class="flex justify-between border-b border-line py-10 text-[24px]"><span>{p.name}</span><span>{p.durationMin} mins · <b>{money(p.pricePence)}</b></span></div>}</For>
            <Show when={s().addons.length}><h3 class="mb-8 text-[28px]">Add-ons</h3></Show>
            <For each={s().addons}>{(a) => (
              <label class="flex items-center gap-20 py-10">
                <input type="checkbox" class="size-34 accent-primary" checked={addons().includes(a.id)} onChange={(e) => setAddons(e.currentTarget.checked ? [...addons(), a.id] : addons().filter((x) => x !== a.id))} />
                <span class="flex-1">{a.name}</span><b>+{money(a.pricePence)}</b>
              </label>
            )}</For>
            <Button class="mt-24" onClick={() => book(s())}>Book this service <ArrowRight /></Button>
          </Sheet>
        )}
      </Show>
      <TabBar active="/services" />
    </div>
  );
}
