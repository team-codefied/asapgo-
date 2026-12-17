import { useNavigate, useSearchParams } from '@solidjs/router';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { CalendarCheck, CalendarDays, Car, Check, CircleCheck, CircleX, Clock, CreditCard, Ellipsis, MapPin, Phone, Plus, RotateCcw, User, X } from 'lucide-solid';
import { DAY, STATUSES, customer, data, driver, money, preview, when, type Booking, type Status } from '../lib/store';
import { Badge, Face, SearchBox, Select, Stat, Tabs, paged } from '../lib/ui';

export default function Bookings() {
  const nav = useNavigate();
  const [params, setParams] = useSearchParams<{ id?: string }>();
  const [tab, setTab] = createSignal<'all' | Status>('all');
  const [query, setQuery] = createSignal('');
  const [service, setService] = createSignal('all');
  const [range, setRange] = createSignal('all');
  const selected = () => data.bookings.find((b) => b.id === params.id);
  const count = (s: Status) => data.bookings.filter((b) => b.status === s).length;
  const list = createMemo(() => {
    const q = query().trim().toLowerCase().replace('#', '');
    return data.bookings.filter((b) => {
      const c = customer(b.customerId);
      return (tab() === 'all' || b.status === tab()) && (service() === 'all' || b.serviceId === service())
        && (range() === 'all' || Math.abs(b.at - Date.now()) <= Number(range()) * DAY)
        && (!q || `${b.id} ${c.name} ${c.phone}`.toLowerCase().includes(q));
    });
  });
  const { rows, Pager } = paged(list, 10);
  const reset = () => { setTab('all'); setQuery(''); setService('all'); setRange('all'); };
  const STEPS = ['Assigned', 'Started', 'In Progress', 'Completed'];
  const step = (s: Status) => ({ Assigned: 0, 'In Progress': 2, Completed: 4 } as Partial<Record<Status, number>>)[s] ?? -1;

  return (
    <>
      <div class="flex gap-16">
        <Stat icon={CalendarDays} tint="red" value={data.bookings.length} label="Total Bookings" />
        <Stat icon={Clock} tint="blue" value={count('Unassigned') + count('Pending')} label="Pending Assignment" />
        <Stat icon={Car} tint="yellow" value={count('In Progress')} label="In Progress" />
        <Stat icon={CircleCheck} tint="green" value={count('Completed')} label="Completed" />
        <Stat icon={CircleX} tint="grey" value={count('Cancelled')} label="Cancelled" />
        <button class="red !h-52 self-center" onClick={preview}><Plus size={18} />New Booking</button>
      </div>
      <div class="mt-22 flex items-start gap-14">
        <section class="card min-w-0 flex-1 p-14">
          <Tabs value={tab()} onPick={setTab} items={[['all', `All Bookings (${data.bookings.length})`], ...STATUSES.map((s) => [s, `${s} (${count(s)})`] as [Status, string])]} />
          <div class="mt-14 flex gap-12">
            <SearchBox value={query()} onInput={setQuery} placeholder="Search by Booking ID, Customer or Phone..." />
            <Select label="Service" value={service()} onPick={setService} options={[['all', 'All Services'], ...data.services.map((s) => [s.id, s.name] as [string, string])]} />
            <Select label="Date range" value={range()} onPick={setRange} options={[['all', 'Any date'], ['1', 'Within a day'], ['7', 'Within a week'], ['30', 'Within 30 days']]} />
            <button class="ghost" onClick={reset}><RotateCcw size={15} />Reset</button>
          </div>
          <table class="table mt-14">
            <thead><tr><th>Booking ID</th><th>Customer</th><th>Service</th><th>Date & Time</th><th>Driver</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              <For each={rows()} fallback={<tr><td colspan="7" class="text-center text-white/60">No bookings match.</td></tr>}>{(b) => (
                <tr class="pick" classList={{ on: params.id === b.id }} onClick={() => setParams({ id: b.id })}>
                  <td><b>#{b.id}</b></td>
                  <td>{customer(b.customerId).name}</td>
                  <td>{b.service}</td>
                  <td><span class="flex items-center gap-6"><CalendarCheck size={14} />{when(b.at)}</span></td>
                  <td><Show when={driver(b.driverId)} fallback="—">{(d) => <span class="flex items-center gap-8"><Face src={d().avatar} name={d().name} size={28} />{d().name.split(' ')[0]} {d().name.split(' ')[1]?.[0]}.</span>}</Show></td>
                  <td><Badge text={b.status} /></td>
                  <td>
                    <span class="flex items-center justify-end gap-6">
                      <Show when={b.status === 'Unassigned'}><button class="red !h-28 !px-12" onClick={(e) => { e.stopPropagation(); preview(); }}>Assign</button></Show>
                      <button class="icon !border-0 !bg-transparent" aria-label={`Details of ${b.id}`}><Ellipsis size={18} /></button>
                    </span>
                  </td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <Pager noun="bookings" />
        </section>

        <Show when={selected()}>{(b) => (
          <aside class="card w-350 flex-none p-14">
            <div class="flex items-center gap-12">
              <b class="text-[21px]">#{b().id}</b><Badge text={b().status} />
              <button class="icon ml-auto !border-0 !bg-transparent" aria-label="Close details" onClick={() => setParams({ id: undefined })}><X size={18} /></button>
            </div>
            <dl class="m-0 mt-12">
              <For each={[
                [User, 'Customer', customer(b().customerId).name], [Car, 'Service', b().service], [CalendarDays, 'Date & Time', when(b().at)],
                [MapPin, 'Service Location', b().area], [Phone, 'Phone', customer(b().customerId).phone],
                [User, 'Assigned Driver', driver(b().driverId)?.name ?? 'Not assigned'],
                [CreditCard, 'Payment', `${money(b().amount)} · ${b().refunded ? 'Refunded' : b().status === 'Cancelled' ? 'Void' : 'Paid'} (test)`],
              ] as const}>{([Icon, label, value]) => (
                <div class="flex items-center gap-12 border-b border-white/8 py-9"><Icon size={18} /><dt class="w-108 text-white/70">{label}</dt><dd class="m-0 flex-1">{value}</dd></div>
              )}</For>
            </dl>
            <h2 class="mt-16">Service Progress</h2>
            <div class="mt-12 flex justify-between">
              <For each={STEPS}>{(label, i) => (
                <div class="flex w-70 flex-col items-center gap-6 text-center text-[12px]">
                  <span class={`grid size-26 place-items-center rounded-full ${i() < step(b().status) ? 'bg-[#12a32c]' : i() === step(b().status) ? 'bg-primary shadow-[0_0_10px_#f60613]' : 'border-2 border-solid border-white/40'}`}><Show when={i() < step(b().status)}><Check size={15} /></Show></span>
                  {label}
                </div>
              )}</For>
            </div>
            <button class="ghost mt-18 w-full" onClick={preview}>Update status</button>
            <button class="ghost mt-10 w-full" disabled={b().status === 'Completed' || b().status === 'Cancelled'} onClick={preview}>{b().driverId ? 'Change driver' : 'Assign driver'}</button>
            <button class="red mt-10 w-full" disabled={!b().driverId} onClick={() => nav(`/tracking?driver=${b().driverId}`)}><MapPin size={17} />View Live Tracking</button>
          </aside>
        )}</Show>
      </div>
    </>
  );
}
