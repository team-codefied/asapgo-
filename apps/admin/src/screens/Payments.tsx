import { createMemo, createSignal, For, Show } from 'solid-js';
import { Coins, CreditCard, Download, HandCoins, RotateCcw, Wallet } from 'lucide-solid';
import { DAY, PAYOUT, customer, data, driver, exportCsv, growth, money, paid, preview, sum, when, type Booking } from '../lib/store';
import { Badge, Donut, Face, Panel, SearchBox, Select, Stat, Tabs, paged } from '../lib/ui';

type Tab = 'transactions' | 'settlements' | 'refunds' | 'payouts';
const METHODS = ['Visa', 'Mastercard', 'Apple Pay', 'Google Pay', 'PayPal'];
const trx = (b: Booking) => `TRX-${88254 + Number(b.id.slice(4))}`;

export default function Payments() {
  const [tab, setTab] = createSignal<Tab>('transactions');
  const [query, setQuery] = createSignal('');
  const [method, setMethod] = createSignal('all');
  const [service, setService] = createSignal('all');
  const [days, setDays] = createSignal('30');
  const charged = () => data.bookings.filter((b) => b.status !== 'Cancelled' || b.refunded);
  const list = createMemo(() => charged().filter((b) => (tab() !== 'refunds' || b.refunded)
    && (method() === 'all' || b.method === method()) && (service() === 'all' || b.serviceId === service())
    && b.at > Date.now() - Number(days()) * DAY
    && `${trx(b)} ${b.id} ${customer(b.customerId).name}`.toLowerCase().includes(query().trim().toLowerCase().replace('#', ''))).sort((a, b) => b.at - a.at));
  const table = paged(list, 8);
  const period = () => charged().filter((b) => b.at > Date.now() - Number(days()) * DAY);

  /** Completed jobs a driver has not yet been paid for. */
  const owed = createMemo(() => data.drivers.map((d) => {
    const jobs = data.bookings.filter((b) => b.driverId === d.id && b.status === 'Completed' && !b.refunded && b.at > d.paidUntil && b.at <= Date.now());
    return { d, jobs: jobs.length, pence: Math.round(sum(jobs, (b) => b.amount) * PAYOUT) };
  }).filter((x) => x.jobs).sort((a, b) => b.pence - a.pence));
  const settlements = paged(owed, 8);
  const history = paged(() => data.payouts, 8);
  const pending = () => sum(owed(), (x) => x.pence);

  const csv = () => exportCsv('asapgo-transactions', [['Transaction', 'Booking', 'Customer', 'Service', 'Amount (GBP)', 'Method', 'Status', 'Date'], ...list().map((b) => [trx(b), b.id, customer(b.customerId).name, b.service, b.amount / 100, b.method, b.refunded ? 'Refunded' : 'Paid', when(b.at)])]);
  const colors = ['#1d8ff0', '#38b6ff', '#a23ce8', '#12b83a', '#e58a5a'];

  return (
    <>
      <div class="flex gap-18">
        <Stat icon={Coins} tint="green" value={money(sum(period(), (b) => b.amount))} label="Total Revenue" change={growth((l) => sum(l, (b) => b.amount), 7)} />
        <Stat icon={CreditCard} tint="blue" value={money(sum(period().filter(paid), (b) => b.amount))} label="Successful Payments" change={growth((l) => sum(l.filter(paid), (b) => b.amount), 7)} />
        <Stat icon={RotateCcw} tint="yellow" value={money(sum(period().filter((b) => b.refunded), (b) => b.amount))} label="Refunds" />
        <Stat icon={HandCoins} tint="red" value={money(sum(period().filter((b) => b.status === 'Completed' && !b.refunded), (b) => b.amount) * PAYOUT)} label="Driver Payouts" />
      </div>
      <div class="mt-20 flex items-start gap-18">
        <section class="card min-w-0 flex-1 p-14">
          <div class="flex items-center justify-between">
            <Tabs<Tab> value={tab()} onPick={setTab} items={[['transactions', 'Transactions'], ['settlements', 'Settlements (Drivers)'], ['refunds', 'Refunds'], ['payouts', 'Payout History']]} />
            <button class="ghost" onClick={csv}><Download size={15} />Export</button>
          </div>
          <Show when={tab() === 'transactions' || tab() === 'refunds'}>
            <div class="mt-14 flex gap-12">
              <SearchBox value={query()} onInput={setQuery} placeholder="Search by Transaction ID, Booking ID or Customer..." />
              <Select label="Payment method" value={method()} onPick={setMethod} options={[['all', 'All Payments'], ...METHODS]} />
              <Select label="Service" value={service()} onPick={setService} options={[['all', 'All Services'], ...data.services.map((s) => [s.id, s.name] as [string, string])]} />
              <Select label="Period" value={days()} onPick={setDays} options={[['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days']]} />
            </div>
            <table class="table mt-14">
              <thead><tr><th>Transaction ID</th><th>Booking ID</th><th>Customer</th><th>Service</th><th>Amount</th><th>Method</th><th>Status</th><th>Booking Date</th><th /></tr></thead>
              <tbody>
                <For each={table.rows()} fallback={<tr><td colspan="9" class="text-center text-white/60">Nothing to show.</td></tr>}>{(b) => (
                  <tr>
                    <td>{trx(b)}</td><td>#{b.id}</td><td>{customer(b.customerId).name}</td><td>{b.service}</td><td>{money(b.amount)}</td><td><b>{b.method}</b></td>
                    <td><Badge text={b.refunded ? 'Refunded' : 'Paid'} /></td><td class="text-[12px]">{when(b.at)}</td>
                    <td><Show when={!b.refunded}><button class="icon !w-auto px-8" onClick={preview}>Refund</button></Show></td>
                  </tr>
                )}</For>
              </tbody>
            </table>
            <table.Pager noun="transactions" />
          </Show>
          <Show when={tab() === 'settlements'}>
            <table class="table mt-14">
              <thead><tr><th>Driver</th><th>Unpaid jobs</th><th>Amount due</th></tr></thead>
              <tbody><For each={settlements.rows()} fallback={<tr><td colspan="3" class="text-center text-white/60">Every driver is paid up.</td></tr>}>{(x) => <tr><td><span class="flex items-center gap-10"><Face src={x.d.avatar} name={x.d.name} />{x.d.name}</span></td><td>{x.jobs}</td><td>{money(x.pence)}</td></tr>}</For></tbody>
            </table>
            <settlements.Pager noun="drivers" />
          </Show>
          <Show when={tab() === 'payouts'}>
            <table class="table mt-14">
              <thead><tr><th>Payout ID</th><th>Driver</th><th>Jobs</th><th>Amount</th><th>Date</th></tr></thead>
              <tbody><For each={history.rows()} fallback={<tr><td colspan="5" class="text-center text-white/60">No payouts recorded yet.</td></tr>}>{(p) => <tr><td>{p.id}</td><td>{driver(p.driverId)?.name}</td><td>{p.jobs}</td><td>{money(p.pence)}</td><td>{when(p.at)}</td></tr>}</For></tbody>
            </table>
            <history.Pager noun="payouts" />
          </Show>
        </section>
        <aside class="flex w-350 flex-none flex-col gap-14">
          <Panel title="Payment Methods (This Period)">
            <Donut size={130} caption="Transactions" parts={METHODS.map((m, i) => ({ label: m, value: period().filter((b) => b.method === m).length, color: colors[i]! }))} />
          </Panel>
          <Panel title="Drivers Awaiting Settlement">
            <For each={owed().slice(0, 3)} fallback={<p class="m-0 text-white/60">All settled.</p>}>{(x) => (
              <div class="flex items-center gap-12 border-t border-white/8 py-10">
                <Face src={x.d.avatar} name={x.d.name} size={38} />
                <span class="flex-1"><b class="block">{x.d.name}</b><span class="text-white/70">{x.jobs} Completed Jobs</span></span>
                <b class="text-[15px]">{money(x.pence)}</b>
              </div>
            )}</For>
          </Panel>
          <Panel title="Payout to Drivers">
            <div class="flex items-center gap-16 rounded-[10px] bg-white/4 p-14">
              <span class="grid size-54 place-items-center rounded-[10px] bg-[#3a0c10] text-primary"><Wallet size={28} /></span>
              <span>Pending Payout<b class="block text-[24px]">{money(pending())}</b></span>
            </div>
            <button class="red mt-14 w-full" disabled={!owed().length} onClick={preview}>Process Payouts →</button>
          </Panel>
        </aside>
      </div>
    </>
  );
}
