import { A, useNavigate } from '@solidjs/router';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { CalendarDays, Car, Clock, Coins, Download, Mail, MapPin, Pencil, Phone, Plus, UserCheck, UserPlus, Users, UserX } from 'lucide-solid';
import { AREAS, DAY, PAYOUT, activeJob, customer, data, driverState, exportCsv, money, paid, preview, sum, when, type Driver } from '../lib/store';
import { Badge, Face, LiveMap, Panel, SearchBox, Select, Stat, Tabs, paged } from '../lib/ui';

/** Switch between the two halves of "Drivers & Customers". */
const Switcher = (p: { at: 'drivers' | 'customers' }) => (
  <div class="mb-14 flex gap-8">
    <For each={['drivers', 'customers'] as const}>{(x) => <A href={`/${x}`} class={`${p.at === x ? 'red' : 'ghost'} !h-30 capitalize text-white no-underline`}>{x}</A>}</For>
  </div>
);

export function Customers() {
  const [tab, setTab] = createSignal<'all' | 'active' | 'inactive'>('all');
  const [query, setQuery] = createSignal('');
  const [area, setArea] = createSignal('all');
  const [picked, setPicked] = createSignal(data.customers.find((c) => c.avatar)?.id ?? data.customers[0]!.id);
  // One pass over bookings, so each table row is a lookup.
  const totals = createMemo(() => {
    const map = new Map<string, { bookings: number; spend: number }>();
    for (const b of data.bookings) {
      const t = map.get(b.customerId) ?? { bookings: 0, spend: 0 };
      t.bookings += 1;
      if (paid(b)) t.spend += b.amount;
      map.set(b.customerId, t);
    }
    return map;
  });
  const of = (id: string) => totals().get(id) ?? { bookings: 0, spend: 0 };
  const list = createMemo(() => data.customers.filter((c) => (tab() === 'all' || c.active === (tab() === 'active')) && (area() === 'all' || c.area === area()) && `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(query().trim().toLowerCase())));
  const { rows, Pager } = paged(list, 8);
  const actives = () => data.customers.filter((c) => c.active).length;
  const current = () => customer(picked());
  const history = () => data.bookings.filter((b) => b.customerId === picked()).sort((a, b) => b.at - a.at);
  const rating = () => { const r = history().flatMap((b) => (b.rating ? [b.rating] : [])); return r.length ? (sum(r, (x) => x) / r.length).toFixed(1) : '—'; };
  const csv = () => exportCsv('asapgo-customers', [['ID', 'Name', 'Email', 'Phone', 'Area', 'Bookings', 'Spend (GBP)', 'Status'], ...list().map((c) => [c.id, c.name, c.email, c.phone, c.area, of(c.id).bookings, of(c.id).spend / 100, c.active ? 'Active' : 'Inactive'])]);

  return (
    <>
      <Switcher at="customers" />
      <div class="flex gap-16">
        <Stat icon={Users} tint="red" value={data.customers.length} label="Total Customers" />
        <Stat icon={UserPlus} tint="green" value={data.customers.filter((c) => c.joined > Date.now() - 30 * DAY).length} label="New This Month" />
        <Stat icon={CalendarDays} tint="blue" value={data.bookings.length} label="Total Bookings" />
        <Stat icon={Coins} tint="yellow" value={money(sum(data.bookings.filter(paid), (b) => b.amount))} label="Total Spend" />
      </div>
      <div class="mt-18 flex items-start gap-18">
        <section class="card min-w-0 flex-1 p-14">
          <div class="flex items-center justify-between">
            <Tabs value={tab()} onPick={setTab} items={[['all', `All Customers (${data.customers.length})`], ['active', `Active (${actives()})`], ['inactive', `Inactive (${data.customers.length - actives()})`]]} />
            <button class="red" onClick={preview}><Plus size={16} />Add Customer</button>
          </div>
          <div class="mt-14 flex gap-14">
            <SearchBox value={query()} onInput={setQuery} placeholder="Search by name, email or phone..." />
            <Select label="Area" class="w-240" value={area()} onPick={setArea} options={[['all', 'All Areas'], ...AREAS]} />
            <button class="ghost" onClick={csv}><Download size={15} />Export</button>
          </div>
          <table class="table mt-14">
            <thead><tr><th>Customer</th><th>Contact</th><th>Total Bookings</th><th>Total Spend</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <For each={rows()} fallback={<tr><td colspan="6" class="text-center text-white/60">No customers match.</td></tr>}>{(c) => (
                <tr class="pick" classList={{ on: picked() === c.id }} onClick={() => setPicked(c.id)}>
                  <td><span class="flex items-center gap-14"><Face src={c.avatar} name={c.name} size={42} /><b>{c.name}</b></span></td>
                  <td class="!py-7 text-[12px]"><span class="flex items-center gap-8"><Phone size={13} />{c.phone}</span><span class="flex items-center gap-8"><Mail size={13} />{c.email}</span></td>
                  <td>{of(c.id).bookings}</td>
                  <td>{money(of(c.id).spend)}</td>
                  <td><Badge text={c.active ? 'Active' : 'Inactive'} /></td>
                  <td><button class="icon" aria-label={`Edit ${c.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Pencil size={14} /></button></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <Pager noun="customers" />
        </section>
        <aside class="flex w-356 flex-none flex-col gap-14">
          <Panel>
            <div class="flex items-center gap-16">
              <Face src={current().avatar} name={current().name} size={78} />
              <span><b class="block text-[19px]">{current().name}</b><span class="block text-[12px] text-white/70">Customer ID: {current().id}</span><Badge text={current().active ? 'Active' : 'Inactive'} /></span>
            </div>
            <div class="mt-12 flex gap-8">
              <a class="ghost flex-1 text-white no-underline" href={`tel:${current().phone}`}><Phone size={14} />Call</a>
              <a class="ghost flex-1 text-white no-underline" href={`mailto:${current().email}`}><Mail size={14} />Email</a>
              <button class="ghost flex-1" onClick={preview}>{current().active ? 'Deactivate' : 'Activate'}</button>
            </div>
            <h2 class="mt-16">Customer Information</h2>
            <p class="mb-0 mt-8 leading-[24px]">{current().name}<br />{current().phone}<br />{current().email}<br />{current().area}, UK</p>
            <h2 class="mt-16">Activity Summary</h2>
            <div class="mt-8 grid grid-cols-3 gap-8 text-center">
              <For each={[[String(of(picked()).bookings), 'Bookings'], [money(of(picked()).spend), 'Total Spend'], [`★ ${rating()}`, 'Avg. Rating']] as const}>{([v, l]) => <div class="rounded-[8px] bg-white/4 p-8"><b class="block text-[16px]">{v}</b><span class="text-[11.5px] text-white/70">{l}</span></div>}</For>
            </div>
          </Panel>
          <Panel title="Recent Bookings">
            <For each={history().slice(0, 3)} fallback={<p class="m-0 text-white/60">No bookings yet.</p>}>{(b) => (
              <A href={`/bookings?id=${b.id}`} class="flex items-center gap-12 border-t border-white/8 py-10 text-white no-underline">
                <span class="w-96"><b class="block">#{b.id}</b><Badge text={b.status} /></span>
                <span class="min-w-0 flex-1"><span class="block">{b.service}</span><span class="text-[11.5px] text-white/70">{when(b.at)}</span></span>
                <b>{money(b.amount)}</b>
              </A>
            )}</For>
          </Panel>
        </aside>
      </div>
    </>
  );
}

export function Drivers() {
  const nav = useNavigate();
  const [tab, setTab] = createSignal('all');
  const [query, setQuery] = createSignal('');
  const [area, setArea] = createSignal('all');
  const [picked, setPicked] = createSignal(data.drivers[0]!.id);
  const is = (d: Driver, t: string) => t === 'all' || (t === 'Online' ? d.status === 'Online' : driverState(d) === t);
  const n = (t: string) => data.drivers.filter((d) => is(d, t)).length;
  const list = createMemo(() => data.drivers.filter((d) => is(d, tab()) && (area() === 'all' || d.area === area()) && `${d.name} ${d.phone} ${d.id}`.toLowerCase().includes(query().trim().toLowerCase())));
  const { rows, Pager } = paged(list, 8);
  const current = () => data.drivers.find((d) => d.id === picked())!;
  const job = () => activeJob(picked());
  const month = () => data.bookings.filter((b) => b.driverId === picked() && b.status === 'Completed' && b.at > Date.now() - 30 * DAY);
  const points = () => {
    const d = current(), j = job();
    return [{ lat: d.lat, lng: d.lng, label: d.name }, ...(j ? [{ lat: d.lat + 0.018, lng: d.lng - 0.022, label: `${j.id} (customer)` }] : [])];
  };
  const csv = () => exportCsv('asapgo-drivers', [['ID', 'Name', 'Email', 'Phone', 'Area', 'Vehicle', 'Registration', 'Status'], ...list().map((d) => [d.id, d.name, d.email, d.phone, d.area, d.vehicle, d.plate, driverState(d)])]);

  return (
    <>
      <Switcher at="drivers" />
      <div class="flex items-start gap-18">
        <div class="min-w-0 flex-1">
          <div class="flex gap-14">
            <Stat icon={Users} tint="red" value={data.drivers.length} label="Total Drivers" />
            <Stat icon={UserCheck} tint="green" value={n('Online') + n('On Job')} label="Active Drivers" />
            <Stat icon={Car} tint="blue" value={n('On Job')} label="On Job" />
            <Stat icon={Clock} tint="yellow" value={n('On Break')} label="On Break" />
            <Stat icon={UserX} tint="grey" value={n('Inactive')} label="Inactive" />
          </div>
          <section class="card mt-18 p-14">
            <div class="flex items-center justify-between">
              <Tabs value={tab()} onPick={setTab} items={[['all', `All Drivers (${data.drivers.length})`], ['Online', `Online (${n('Online')})`], ['On Job', `On Job (${n('On Job')})`], ['Offline', `Offline (${n('Offline')})`]]} />
              <button class="red" onClick={preview}><Plus size={16} />Add Driver</button>
            </div>
            <div class="mt-14 flex gap-14">
              <SearchBox value={query()} onInput={setQuery} placeholder="Search driver by name, phone or ID..." />
              <Select label="Area" class="w-180" value={area()} onPick={setArea} options={[['all', 'All Areas'], ...AREAS]} />
              <button class="ghost" onClick={csv}><Download size={15} />Export</button>
            </div>
            <table class="table mt-14">
              <thead><tr><th>Driver</th><th>Contact</th><th>Vehicle</th><th>Current Status</th><th>Active Job</th><th>Actions</th></tr></thead>
              <tbody>
                <For each={rows()} fallback={<tr><td colspan="6" class="text-center text-white/60">No drivers match.</td></tr>}>{(d) => (
                  <tr class="pick" classList={{ on: picked() === d.id }} onClick={() => setPicked(d.id)}>
                    <td><span class="flex items-center gap-12"><Face src={d.avatar} name={d.name} size={44} /><span><b class="block">{d.name}</b><span class="text-white/70">{d.id}</span></span></span></td>
                    <td><span class="flex items-center gap-8"><Phone size={13} />{d.phone}</span></td>
                    <td><span class="flex items-center gap-10"><img src={`/img/car-${d.color}.png`} alt="" class="w-62 mix-blend-lighten" /><span>{d.vehicle}<br />{d.plate}</span></span></td>
                    <td><Badge text={driverState(d)} /></td>
                    <td>{activeJob(d.id) ? `#${activeJob(d.id)!.id}` : '—'}</td>
                    <td><button class="icon" aria-label={`Edit ${d.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Pencil size={14} /></button></td>
                  </tr>
                )}</For>
              </tbody>
            </table>
            <Pager noun="drivers" />
          </section>
        </div>
        <aside class="flex w-356 flex-none flex-col gap-12">
          <Panel>
            <div class="flex items-center gap-16">
              <Face src={current().avatar} name={current().name} size={78} />
              <span><b class="block text-[19px]">{current().name}</b><span class="block text-white/70">{current().id}</span><Badge text={driverState(current())} /></span>
            </div>
            <div class="mt-12 flex gap-8">
              <a class="ghost flex-1 text-white no-underline" href={`tel:${current().phone}`}><Phone size={14} />Call</a>
              <a class="ghost flex-1 text-white no-underline" href={`mailto:${current().email}`}><Mail size={14} />Email</a>
              <button class="red flex-1" onClick={() => nav(`/tracking?driver=${picked()}`)}><MapPin size={14} />Live Track</button>
            </div>
            <h2 class="mt-14">Driver Information</h2>
            <p class="mb-0 mt-8 leading-[23px]">{current().phone}<br />{current().email}<br />{current().area}, UK<br />{current().vehicle} ({current().plate})</p>
          </Panel>
          <Panel title="Current Job" right={<Show when={job()}><b class="text-primary">#{job()!.id}</b></Show>}>
            <Show when={job()} fallback={<p class="m-0 text-white/60">No job in progress.</p>}>
              <A href={`/bookings?id=${job()!.id}`} class="block text-white no-underline"><b class="block">{job()!.service}</b><span class="text-white/70">{when(job()!.at)} · {job()!.area}</span></A>
            </Show>
          </Panel>
          <Panel title="Live Location"><LiveMap class="h-170" points={points()} route={!!job()} /></Panel>
          <Panel title="Driver Performance" right={<span class="text-white/70">Last 30 Days</span>}>
            <div class="grid grid-cols-4 gap-8 text-center">
              <For each={[[String(month().length), 'Jobs'], [current().rating.toFixed(1), 'Rating'], [`${current().onTime}%`, 'On-Time'], [money(sum(month(), (b) => b.amount) * PAYOUT), 'Earnings']] as const}>{([v, l]) => <div class="rounded-[8px] bg-white/4 px-2 py-10"><b class="block text-[15px]">{v}</b><span class="text-[11.5px] text-white/70">{l}</span></div>}</For>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}
