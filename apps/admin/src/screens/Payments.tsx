import { createMemo, createSignal, For } from 'solid-js';
import { Apple, ArrowRight, Calendar, ChevronLeft, ChevronRight, CreditCard, Download, Ellipsis, HandCoins, Coins, RotateCcw, Search, Wallet } from 'lucide-solid';
import { exportCsv, preview } from '../lib/store';
import { payments, settlements } from '../lib/figma';
import { Kpi, Photo, Select, Trend } from '../lib/ui';

const Method = (p: { kind: string }) => (
  <>
    {p.kind === 'visa' && <b class="text-[18px] italic tracking-tight text-white">VISA</b>}
    {p.kind === 'mastercard' && <span class="relative inline-block h-24 w-38"><i class="absolute left-2 top-0 size-24 rounded-full bg-[#eb001b]" /><i class="absolute right-2 top-0 size-24 rounded-full bg-[#f79e1b] mix-blend-screen" /></span>}
    {p.kind === 'apple' && <span class="flex items-center gap-1 text-[18px] font-semibold"><Apple size={17} fill="white" />Pay</span>}
    {p.kind === 'google' && <span class="text-[17px] font-medium"><span class="text-[#4285f4]">G</span> Pay</span>}
  </>
);

const Donut = () => {
  // Card, Apple Pay, Google Pay and other, drawn clockwise from the top as in the design.
  const parts: [number, string][] = [[58, '#1c78e8'], [12, '#1fb53d'], [12, '#e8873a'], [18, '#8d5cf0']];
  const C = 2 * Math.PI * 38;
  let before = 0;
  return (
    <svg viewBox="0 0 100 100" class="size-118 flex-none" role="img" aria-label="Payment methods">
      {parts.map(([v, color]) => { const el = <circle cx="50" cy="50" r="38" fill="none" stroke={color} stroke-width="14" stroke-dasharray={`${(v / 100) * C - 0.6} ${C}`} stroke-dashoffset={-(before / 100) * C} transform="rotate(-90 50 50)" />; before += v; return el; })}
      <text x="50" y="49" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">286</text>
      <text x="50" y="60" text-anchor="middle" fill="#fff" font-size="6.2">Transactions</text>
    </svg>
  );
};

export default function Payments() {
  const [tab, setTab] = createSignal('Transactions');
  const [query, setQuery] = createSignal('');
  const [kind, setKind] = createSignal('all');
  const [service, setService] = createSignal('all');
  const list = createMemo(() => {
    const q = query().trim().toLowerCase();
    return payments.filter((p) => (kind() === 'all' || p.status === kind()) && (service() === 'all' || p.service === service()) && (!q || `${p.trx} ${p.booking} ${p.customer}`.toLowerCase().includes(q)));
  });
  const csv = () => exportCsv('asapgo-transactions', [['Transaction', 'Booking', 'Customer', 'Service', 'Amount', 'Method', 'Status', 'Date'], ...list().map((p) => [p.trx, p.booking, p.customer, p.service, p.amount, p.method, p.status, p.at])]);

  return (
    <>
      <div class="flex items-center gap-18">
        <Kpi icon={Coins} tint="green" value="£8,460.00" label="Total Revenue" width={303} class="!h-110" sub={<Trend up value="+18%" note="vs last week" />} />
        <Kpi icon={CreditCard} tint="blue" value="£7,920.00" label="Successful Payments" width={302} class="!h-110" sub={<Trend up value="+16%" />} />
        <Kpi icon={RotateCcw} tint="yellow" value="£120.00" label="Refunds" width={296} class="!h-110" sub={<Trend up={false} value="-4%" />} />
        <Kpi icon={HandCoins} tint="red" value="£2,640.00" label="Driver Payouts" width={296} class="!h-110" sub={<Trend up value="+12%" />} />
      </div>
      <div class="mt-24 flex items-start gap-17">
        <section class="card w-886 flex-none px-14 pb-18 pt-0">
          <div class="flex items-center justify-between border-b border-white/8">
            <div class="flex">
              <For each={['Transactions', 'Settlements (Drivers)', 'Refunds', 'Payout History']}>{(t) => <button class={`tab !h-58 !px-12 !text-[17px] ${tab() === t ? 'on' : ''}`} onClick={() => (t === 'Transactions' ? setTab(t) : preview())}>{t}</button>}</For>
            </div>
            <button class="input flex !h-40 w-108 items-center justify-center gap-8 text-[15px]" onClick={csv}><Download size={18} />Export</button>
          </div>
          <div class="mt-18 flex items-center gap-14">
            <label class="input flex !h-40 w-350 items-center gap-10 !bg-[#13151a]"><Search size={18} /><input class="min-w-0 flex-1 border-0 bg-transparent text-[13px]" placeholder="Search by Transaction ID, Booking ID or Customer..." value={query()} onInput={(e) => setQuery(e.currentTarget.value)} /></label>
            <Select label="Payments" class="w-134 [&_select]:!h-40 [&_select]:text-[14.5px]" value={kind()} onPick={setKind} options={[['all', 'All Payments'], 'Paid', 'Refunded']} />
            <Select label="Services" class="w-130 [&_select]:!h-40 [&_select]:text-[14.5px]" value={service()} onPick={setService} options={[['all', 'All Services'], ...[...new Set(payments.map((p) => p.service))].map((s) => [s, s] as [string, string])]} />
            <button class="input flex !h-40 w-214 items-center gap-10 whitespace-nowrap text-[14px]" onClick={preview}><Calendar size={18} />Mar 1, 2025 – Mar 17, 2025</button>
          </div>
          <table class="table mt-16 table-fixed [&_td]:!h-[49px] [&_td]:!text-[14px] [&_th]:!bg-transparent [&_th]:!text-[12.5px]">
            <colgroup><col width="98" /><col width="90" /><col width="112" /><col width="124" /><col width="66" /><col width="108" /><col width="76" /><col width="150" /><col width="28" /></colgroup>
            <thead><tr class="border-b border-white/12"><th>Transaction ID</th><th>Booking ID</th><th>Customer</th><th>Service</th><th>Amount</th><th class="text-center">Payment Method</th><th class="text-center">Status</th><th>Date & Time</th><th /></tr></thead>
            <tbody>
              <For each={list()} fallback={<tr><td colspan="9" class="text-center text-white/60">No transactions match.</td></tr>}>{(p) => (
                <tr>
                  <td>{p.trx}</td><td>#{p.booking}</td><td>{p.customer}</td><td class="!text-[13.5px]">{p.service}</td><td>{p.amount}</td>
                  <td><span class="flex justify-center"><Method kind={p.method} /></span></td>
                  <td class="!text-center"><span class={`badge !h-26 !min-w-60 !px-10 ${p.status === 'Paid' ? 'g' : 'bright'}`}>{p.status}</span></td>
                  <td class="!text-[11.5px]">{p.at}</td>
                  <td class="!px-0"><button class="border-0 bg-transparent" aria-label={`More for ${p.trx}`} onClick={preview}><Ellipsis size={18} /></button></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <div class="flex items-center justify-between pt-18">
            <span class="pl-4 text-[15px]">Showing 1–8 of 286 transactions</span>
            <div class="flex gap-9">
              <button class="icon !size-36" aria-label="Previous page" onClick={preview}><ChevronLeft size={17} /></button>
              <For each={[1, 2, 3, '…', 36]}>{(n, i) => <button class={`icon !size-36 text-[15px] ${i() === 0 ? '!border-primary !bg-primary' : ''}`} onClick={i() === 0 ? undefined : preview}>{n}</button>}</For>
              <button class="icon !size-36" aria-label="Next page" onClick={preview}><ChevronRight size={17} /></button>
            </div>
          </div>
        </section>

        <div class="flex w-348 flex-none flex-col gap-17">
          <section class="card p-16">
            <h2 class="text-[19px]">Payment Methods <span class="font-normal">(This Period)</span></h2>
            <div class="mt-12 flex items-center gap-14">
              <Donut />
              <ul class="m-0 flex-1 list-none p-0 text-[12px]">
                <For each={[['#1c78e8', 'Card (Visa/Mastercard)', '58%'], ['#8d5cf0', 'Apple Pay', '18%'], ['#1fb53d', 'Google Pay', '12%'], ['#e8873a', 'Other', '12%']]}>{([c, l, v]) => <li class="flex items-center gap-6 py-5"><i class="size-9 flex-none rounded-full" style={{ background: c }} /><span class="flex-1 whitespace-nowrap">{l}</span><b class="font-semibold">{v}</b></li>}</For>
              </ul>
            </div>
          </section>
          <section class="card p-16 pb-8">
            <div class="flex items-center justify-between"><h2 class="text-[19px]">Recent Driver Settlements</h2><button class="flex items-center gap-4 border-0 bg-transparent text-[14px] text-primary" onClick={preview}>View All<ArrowRight size={15} /></button></div>
            <For each={settlements}>{(s, i) => (
              <div class="flex h-61 items-center gap-12 border-t border-white/8 first:mt-12">
                <Photo src={`f-drv-${i()}`} size={36} />
                <span class="flex-1 leading-[20px]"><span class="block text-[14.5px]">{s.name}</span><span class="text-[12.5px]">{s.jobs}</span></span>
                <b class="text-[16.5px]">{s.amount}</b>
                <span class="badge g !h-26 !min-w-50 !px-10">Paid</span>
              </div>
            )}</For>
          </section>
          <section class="card p-16">
            <h2 class="text-[19px]">Payout to Drivers</h2>
            <div class="mt-12 flex items-center gap-14 rounded-[10px] bg-white/[.04] p-0 pr-14">
              <span class="grid size-76 flex-none place-items-center rounded-[10px] bg-[#3a0c10] text-[#ff3b47]"><Wallet size={36} stroke-width={1.5} /></span>
              <span><span class="block text-[14px]">Pending Payout</span><b class="block text-[31px] leading-[38px]">£560.00</b></span>
            </div>
            <button class="red mt-12 !h-42 w-full text-[16px]" onClick={preview}>Process Payouts<ArrowRight size={17} /></button>
          </section>
        </div>
      </div>
    </>
  );
}
