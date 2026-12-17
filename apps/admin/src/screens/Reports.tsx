import { A } from '@solidjs/router';
import { createMemo, createSignal, For } from 'solid-js';
import { ArrowUpRight, CalendarCheck, CalendarDays, Car, CircleX, Download, Layers, Star, Users } from 'lucide-solid';
import { AREAS, DAY, PAYOUT, data, exportCsv, money, paid, sum, type Booking } from '../lib/store';
import { AreaChart, Donut, Face, Panel, Select, Stat, TINT, type Tint } from '../lib/ui';

const COLORS = ['#f62b36', '#1d8ff0', '#12b83a', '#f7a60b', '#9466e8', '#9aa3ab'];

export default function Reports() {
  const [days, setDays] = createSignal('30');
  const [service, setService] = createSignal('all');
  const [driver, setDriver] = createSignal('all');
  const [area, setArea] = createSignal('all');
  const match = (b: Booking) => (service() === 'all' || b.serviceId === service()) && (driver() === 'all' || b.driverId === driver()) && (area() === 'all' || b.area === area());
  const between = (from: number, to: number) => data.bookings.filter((b) => match(b) && b.at > Date.now() - from * DAY && b.at <= Date.now() - to * DAY);
  const span = () => Number(days());
  const list = createMemo(() => between(span(), 0));
  const before = createMemo(() => between(span() * 2, span()));
  const revenue = (l: Booking[]) => sum(l.filter(paid), (b) => b.amount);
  const count = (l: Booking[], s: string) => l.filter((b) => b.status === s).length;
  const change = (f: (l: Booking[]) => number) => (f(before()) ? Math.round(((f(list()) - f(before())) / f(before())) * 100) : 0);
  const ratings = () => list().flatMap((b) => (b.rating ? [b.rating] : []));
  const average = () => (ratings().length ? sum(ratings(), (r) => r) / ratings().length : 0);

  const buckets = (size: number) => Array.from({ length: Math.ceil(span() / size) }, (_, i) => {
    const from = span() - i * size, to = Math.max(0, from - size);
    return { label: new Date(Date.now() - from * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), list: between(from, to) };
  });
  const daily = createMemo(() => buckets(Math.max(1, Math.round(span() / 15))));
  const weekly = createMemo(() => buckets(span() / 5));
  const byService = () => {
    const rows = data.services.map((s) => ({ label: s.name, value: list().filter((b) => b.serviceId === s.id).length })).sort((a, b) => b.value - a.value);
    return [...rows.slice(0, 5), { label: 'Other Services', value: sum(rows.slice(5), (r) => r.value) }].map((r, i) => ({ ...r, color: COLORS[i]! }));
  };
  const byDriver = () => data.drivers.map((d) => {
    const jobs = list().filter((b) => b.driverId === d.id && b.status === 'Completed');
    return { d, jobs: jobs.length, earned: sum(jobs, (b) => b.amount) * PAYOUT };
  }).sort((a, b) => b.earned - a.earned).slice(0, 3);
  const byArea = () => AREAS.map((a) => ({ a, value: revenue(list().filter((b) => b.area === a)) }));
  const newCustomers = (from: number, to: number) => data.customers.filter((c) => c.joined > Date.now() - from * DAY && c.joined <= Date.now() - to * DAY).length;
  const months = () => [0, 1, 2].map((i) => {
    const l = between((i + 1) * 30, i * 30), r = l.flatMap((b) => (b.rating ? [b.rating] : []));
    return { month: new Date(Date.now() - (i * 30 + 1) * DAY).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }), bookings: l.length, done: count(l, 'Completed'), revenue: revenue(l), customers: newCustomers((i + 1) * 30, i * 30), rating: r.length ? (sum(r, (x) => x) / r.length).toFixed(1) : '—' };
  });
  const download = () => exportCsv('asapgo-report', [['Month', 'Bookings', 'Completed', 'Revenue (GBP)', 'New customers', 'Average rating'], ...months().map((m) => [m.month, m.bookings, m.done, m.revenue / 100, m.customers, m.rating])]);

  const insight = (icon: any, tint: Tint, value: string, label: string) => (
    <div class="flex items-center gap-12 rounded-[8px] bg-white/3 p-5">
      <span class="grid size-34 place-items-center rounded-[8px]" style={{ background: TINT[tint][0], color: TINT[tint][1] }}>{icon}</span>
      <b class="w-62 text-[17px]">{value}</b><span>{label}</span>
    </div>
  );

  return (
    <div class="flex flex-col gap-12">
      <div class="flex gap-16">
        <Select label="Period" class="w-290" value={days()} onPick={setDays} options={[['7', 'Last 7 Days'], ['30', 'Last 30 Days'], ['90', 'Last 90 Days']]} />
        <Select label="Service" class="w-270" value={service()} onPick={setService} options={[['all', 'All Services'], ...data.services.map((s) => [s.id, s.name] as [string, string])]} />
        <Select label="Driver" class="w-200" value={driver()} onPick={setDriver} options={[['all', 'All Drivers'], ...data.drivers.map((d) => [d.id, d.name] as [string, string])]} />
        <Select label="Area" class="w-200" value={area()} onPick={setArea} options={[['all', 'All Areas'], ...AREAS]} />
        <button class="red ml-auto" onClick={download}><Download size={16} />Export Report</button>
      </div>
      <div class="flex gap-16">
        <Stat icon={CalendarDays} tint="green" value={list().length} label="Total Bookings" change={change((l) => l.length)} />
        <Stat icon={Layers} tint="blue" value={money(revenue(list()))} label="Total Revenue" change={change(revenue)} />
        <Stat icon={CalendarCheck} tint="yellow" value={count(list(), 'Completed')} label="Completed Jobs" change={change((l) => count(l, 'Completed'))} />
        <Stat icon={CircleX} tint="red" value={count(list(), 'Cancelled')} label="Cancelled Jobs" change={change((l) => count(l, 'Cancelled'))} />
        <Stat icon={Star} tint="purple" value={average().toFixed(1)} label="Avg. Customer Rating" note={`(${ratings().length} ratings)`} />
      </div>
      <div class="grid grid-cols-[1.75fr_1.35fr_1fr] gap-16">
        <Panel title="Revenue Overview">
          <b class="text-[22px]">{money(revenue(list()))}</b> <span class="text-white/70">{change(revenue) >= 0 ? '+' : ''}{change(revenue)}% vs previous period</span>
          <AreaChart height={135} values={daily().map((x) => revenue(x.list) / 100)} labels={daily().map((x) => x.label)} format={(n) => money(n * 100)} />
        </Panel>
        <Panel title="Bookings by Service"><Donut parts={byService()} caption="Bookings" size={140} /></Panel>
        <Panel title="Key Insights">
          <div class="flex flex-col gap-8">
            {insight(<ArrowUpRight size={18} />, 'green', `${change(revenue)}%`, 'Revenue Growth')}
            {insight(<Users size={18} />, 'blue', `${newCustomers(span(), 0)}`, 'New Customers')}
            {insight(<Car size={18} />, 'purple', (count(list(), 'Completed') / data.drivers.length).toFixed(1), 'Jobs per driver')}
            {insight(<Star size={18} />, 'yellow', `${average().toFixed(1)}/5`, 'Customer Satisfaction')}
          </div>
        </Panel>
      </div>
      <div class="grid grid-cols-[1.45fr_1fr_1.15fr] gap-16">
        <Panel title="Bookings Trend">
          <div class="flex h-120 items-end justify-around gap-16 border-b border-white/10">
            <For each={weekly()}>{(w) => (
              <div class="flex h-full flex-1 flex-col items-center justify-end gap-4">
                <b>{w.list.length}</b>
                <div class="w-52 rounded-t-[6px] bg-[linear-gradient(180deg,#ff1420,#a3000a)]" style={{ height: `${(w.list.length / Math.max(1, ...weekly().map((x) => x.list.length))) * 92}px` }} />
              </div>
            )}</For>
          </div>
          <div class="mt-6 flex justify-around text-[12px]"><For each={weekly()}>{(w) => <span class="flex-1 text-center">{w.label}</span>}</For></div>
        </Panel>
        <Panel title="Jobs by Status">
          <Donut caption="Jobs" size={115} parts={[
            { label: 'Completed', value: count(list(), 'Completed'), color: '#12b83a' },
            { label: 'Cancelled', value: count(list(), 'Cancelled'), color: '#f62b36' },
            { label: 'Open', value: list().length - count(list(), 'Completed') - count(list(), 'Cancelled'), color: '#1d8ff0' },
          ]} />
        </Panel>
        <Panel title="Top Performing Drivers" right={<A href="/drivers" class="text-primary no-underline">View All →</A>}>
          <For each={byDriver()}>{(r) => (
            <div class="flex items-center gap-12 border-t border-white/6 py-5">
              <Face src={r.d.avatar} name={r.d.name} size={40} />
              <span class="flex-1"><b class="block">{r.d.name}</b><span class="text-white/70">{r.jobs} Jobs</span></span>
              <b>{money(r.earned)}</b>
              <span class="badge g !min-w-0">★ {r.d.rating.toFixed(1)}</span>
            </div>
          )}</For>
        </Panel>
      </div>
      <div class="grid grid-cols-[1fr_1.55fr] gap-16">
        <Panel title="Revenue by Area">
          <For each={byArea()}>{(r) => (
            <div class="flex items-center gap-12 py-3">
              <span class="w-86">{r.a}</span>
              <div class="h-18 flex-1 rounded-[4px] bg-white/5"><div class="h-full rounded-[4px] bg-primary" style={{ width: `${(r.value / Math.max(1, ...byArea().map((x) => x.value))) * 100}%` }} /></div>
              <span class="w-82 text-right">{money(r.value)}</span>
              <span class="w-32 text-right text-white/70">{Math.round((r.value / (revenue(list()) || 1)) * 100)}%</span>
            </div>
          )}</For>
        </Panel>
        <Panel title="Monthly Performance Summary" class="compact">
          <table class="table">
            <thead><tr><th>Month</th><th>Bookings</th><th>Completed</th><th>Revenue</th><th>New Customers</th><th>Avg. Rating</th></tr></thead>
            <tbody><For each={months()}>{(m, i) => <tr classList={{ on: i() === 0 }}><td>{m.month}</td><td>{m.bookings}</td><td>{m.done}</td><td>{money(m.revenue)}</td><td>{m.customers}</td><td>★ {m.rating}</td></tr>}</For></tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}
