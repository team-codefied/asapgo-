/** Dashboard, live tracking and settings. No designs were supplied for these three. */
import { A, useSearchParams } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { CalendarDays, Car, Clock, Coins } from 'lucide-solid';
import { activeJob, customer, data, driver, driverState, lastDays, money, paid, preview, sum, when } from '../lib/store';
import { Badge, Face, LiveMap, Panel, Select, Stat } from '../lib/ui';

export function Dashboard() {
  const today = () => data.bookings.filter((b) => new Date(b.at).toDateString() === new Date().toDateString());
  const waiting = () => data.bookings.filter((b) => b.status === 'Unassigned' || b.status === 'Pending');
  const running = () => data.bookings.filter((b) => b.status === 'In Progress');
  const table = (title: string, list: () => typeof data.bookings, empty: string) => (
    <Panel title={title} right={<A href="/bookings" class="text-primary no-underline">View All →</A>}>
      <table class="table">
        <thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>When</th><th>Driver</th><th>Status</th></tr></thead>
        <tbody><For each={list().slice(0, 8)} fallback={<tr><td colspan="6" class="text-center text-white/60">{empty}</td></tr>}>{(b) => (
          <tr><td><A href={`/bookings?id=${b.id}`} class="font-bold text-white">#{b.id}</A></td><td>{customer(b.customerId).name}</td><td>{b.service}</td><td class="text-[12px]">{when(b.at)}</td><td>{driver(b.driverId)?.name ?? '—'}</td><td><Badge text={b.status} /></td></tr>
        )}</For></tbody>
      </table>
    </Panel>
  );
  return (
    <div class="flex flex-col gap-18">
      <div class="flex gap-18">
        <Stat icon={CalendarDays} tint="red" value={today().length} label="Bookings today" />
        <Stat icon={Clock} tint="blue" value={waiting().length} label="Waiting for a driver" />
        <Stat icon={Car} tint="yellow" value={running().length} label="In progress" />
        <Stat icon={Coins} tint="green" value={money(sum(lastDays(30).filter(paid), (b) => b.amount))} label="Revenue, last 30 days" />
      </div>
      {table('Waiting for a driver', waiting, 'Nothing is waiting.')}
      {table('In progress', running, 'No jobs are in progress.')}
    </div>
  );
}

export function Tracking() {
  const [params, setParams] = useSearchParams<{ driver?: string }>();
  const out = () => data.drivers.filter((d) => d.status === 'Online');
  const shown = () => (params.driver ? data.drivers.filter((d) => d.id === params.driver) : out().filter((d) => d.area === area()));
  const [area, setArea] = createSignal('London');
  return (
    <div class="flex gap-18">
      <Panel class="w-340 flex-none" title={`Online drivers (${out().length})`}>
        <Select label="Area" class="w-full" value={area()} onPick={(v) => { setArea(v); setParams({ driver: undefined }); }} options={['London', 'Manchester', 'Birmingham', 'Leeds']} />
        <div class="mt-10 max-h-740 overflow-auto">
          <For each={out().filter((d) => d.area === area())} fallback={<p class="text-white/60">Nobody online here.</p>}>{(d) => (
            <button class={`flex w-full items-center gap-12 rounded-[8px] border-0 px-8 py-8 text-left ${params.driver === d.id ? 'bg-primary/15' : 'bg-transparent'}`} onClick={() => setParams({ driver: d.id })}>
              <Face src={d.avatar} name={d.name} size={38} />
              <span class="flex-1"><b class="block">{d.name}</b><span class="text-white/70">{activeJob(d.id) ? `On #${activeJob(d.id)!.id}` : d.vehicle}</span></span>
              <Badge text={driverState(d)} />
            </button>
          )}</For>
        </div>
      </Panel>
      <Panel class="flex-1" title="Map" right={<Show when={params.driver}><button class="ghost !h-30" onClick={() => setParams({ driver: undefined })}>Show everyone</button></Show>}>
        <LiveMap class="h-800" points={shown().map((d) => ({ lat: d.lat, lng: d.lng, label: `${d.name} · ${driverState(d)}` }))} />
        <p class="mb-0 mt-10 text-white/60">Sample positions. Real positions from the phone app need a server.</p>
      </Panel>
    </div>
  );
}

export function Support() {
  return (
    <div class="grid grid-cols-2 items-start gap-18">
      <Panel title="Support requests">
        <For each={data.tickets}>{(t) => (
          <div class="flex items-center gap-14 border-t border-white/8 py-12">
            <span class="flex-1"><b class="block">{t.subject}</b><span class="text-white/70">{t.from}</span></span>
            <button class="ghost" onClick={preview}>Mark resolved</button>
          </div>
        )}</For>
      </Panel>
      <Panel title="Alpha settings">
        <p class="mt-0 text-white/80">This alpha is a static preview with fixed sample data. It is not connected to the phone app.</p>
      </Panel>
    </div>
  );
}
