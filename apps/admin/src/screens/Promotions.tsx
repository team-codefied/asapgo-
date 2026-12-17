import { For } from 'solid-js';
import { ArrowRight, ChartColumn, ChevronDown, Coins, Gift, Infinity as InfinityIcon, Plus, RefreshCw, SquarePen, Tag, Ticket, Trash2, TrendingUp, Users } from 'lucide-solid';
import { preview } from '../lib/store';
import { promoLine, promos, referrals } from '../lib/figma';
import { Kpi, Photo, Toggle, curve } from '../lib/ui';

/** Promotion Performance line, in the design's chart box (44..589 wide, 100 at y=12, 0 at y=115). */
const POINTS = promoLine.map((v, i) => [44 + (i * 545) / (promoLine.length - 1), 115 - (v / 100) * 103] as const);
const LINE = curve(POINTS);

const IconBtn = (p: { label: string; danger?: boolean; onClick: () => void; children: any }) => (
  <button class={`grid size-28 place-items-center rounded-[6px] border border-solid ${p.danger ? 'border-primary/40 bg-primary/10 text-primary' : 'border-white/15 bg-[#15171b]'}`} aria-label={p.label} onClick={p.onClick}>{p.children}</button>
);

export default function Promotions() {
  return (
    <>
      <div class="flex items-center gap-18">
        <Kpi icon={Tag} tint="green" value="6" label="Active Promotions" width={312} class="!h-88" />
        <Kpi icon={Users} tint="blue" value="428" label="Total Referrals" width={297} class="!h-88" />
        <Kpi icon={Gift} tint="yellow" value="£2,140.00" label="Referral Rewards" width={296} class="!h-88" />
        <Kpi icon={ChartColumn} tint="red" value="+18%" label="Bookings from Offers" width={287} class="!h-88" />
      </div>

      <div class="mt-18 flex items-start gap-18">
        <section class="card w-675 flex-none p-0">
          <div class="flex h-62 items-center justify-between px-18"><h2 class="text-[22px]">Promotional Campaigns</h2><button class="red !h-38 !w-194 !rounded-[7px] !px-0 text-[16px]" onClick={preview}><Plus size={19} />Create Promotion</button></div>
          <table class="table table-fixed [&_td]:!h-[58px] [&_th]:!text-[13.5px]">
            <colgroup><col width="246" /><col width="106" /><col width="134" /><col width="84" /><col width="105" /></colgroup>
            <thead><tr class="[&_th]:!bg-white/[.035]"><th class="!pl-70">Promotion Name</th><th class="text-center">Discount</th><th>Validity</th><th class="text-center">Status</th><th class="text-center">Actions</th></tr></thead>
            <tbody>
              <For each={promos}>{(p, i) => (
                <tr>
                  <td class="!pl-14"><span class="flex items-center gap-12"><img src={`/img/f-promo-${i()}.webp`} alt="" width="62" height="50" class="h-50 w-62 flex-none rounded-[6px]" /><span class="leading-[19px]"><b class="block text-[15px]">{p.name}</b><span class="whitespace-nowrap text-[11px]">{p.text}</span></span></span></td>
                  <td class="!text-center"><span class="badge r !h-26 !bg-[#8b1424] !px-10 !text-[12.5px]">{p.off}</span></td>
                  <td class="!text-[13.5px]">{p.valid}</td>
                  <td class="!text-center"><span class="badge !h-26 !bg-[#17a02d] !px-12">Active</span></td>
                  <td><span class="flex justify-center gap-8"><IconBtn label={`Edit ${p.name}`} onClick={preview}><SquarePen size={15} /></IconBtn><IconBtn danger label={`Delete ${p.name}`} onClick={preview}><Trash2 size={15} /></IconBtn></span></td>
                </tr>
              )}</For>
            </tbody>
          </table>
        </section>

        <section class="card w-554 flex-none p-0 pb-14">
          <div class="flex h-62 items-center px-18"><h2 class="text-[22px]">Referral Program</h2></div>
          <div class="relative mx-17 h-184 overflow-hidden rounded-[12px] bg-[radial-gradient(120%_140%_at_85%_50%,#8a0a14,#2a0509_55%,#14050a)]">
            <img src="/img/f-gift.webp" alt="" width="243" height="184" class="absolute bottom-0 right-0 h-184 w-243 [mask-image:linear-gradient(90deg,transparent,#000_22%)]" />
            <div class="absolute left-28 top-26 leading-[30px]">
              <b class="block text-[25px]">Refer a Friend & Get</b>
              <b class="block text-[47px] leading-[48px] text-primary">£10 Credit</b>
              <span class="mt-10 block text-[16px] leading-[22px]">Your friend gets £10 OFF<br />on their first booking.</span>
            </div>
          </div>
          <div class="mx-17 mt-12 rounded-[10px] bg-white/[.03] px-14">
            <div class="flex h-36 items-center gap-12 text-[15px]"><RefreshCw size={19} /><span class="flex-1">Referral Program</span><span class="text-[14px]">Enabled</span><Toggle label="Referral program" on onChange={preview} /></div>
            <div class="flex h-36 items-center gap-12 text-[15px]"><Gift size={19} /><span class="flex-1">Referral Reward (For You)</span><input aria-label="Referral reward" class="input !h-28 w-136 text-center text-[15px]" readOnly value="£10.00" /></div>
            <div class="flex h-36 items-center gap-12 text-[15px]"><Users size={19} /><span class="flex-1">Friend Discount (New User)</span><input aria-label="Friend discount" class="input !h-28 w-136 text-center text-[15px]" readOnly value="£10.00" /></div>
            <div class="flex h-36 items-center gap-12 text-[15px]"><InfinityIcon size={19} /><span class="flex-1">Referral Validity</span><span class="input flex !h-28 w-136 items-center justify-between text-[15px]">No Expiry<ChevronDown size={15} /></span></div>
          </div>
        </section>
      </div>

      <div class="mt-18 flex items-start gap-17">
        <section class="card w-632 flex-none p-16">
          <div class="flex h-30 items-center justify-between"><h2 class="text-[22px]">Promotion Performance</h2><span class="input flex !h-34 w-130 items-center justify-between text-[14.5px]">Last 30 Days<ChevronDown size={16} /></span></div>
          <div class="mt-16 grid grid-cols-[193px_194px_187px] gap-10">
            <span class="flex h-72 items-center gap-12 rounded-[10px] bg-white/[.04] px-8"><span class="grid size-50 flex-none place-items-center rounded-[8px] bg-[#3a0c10] text-[#ff3b47]"><Ticket size={28} /></span><span class="whitespace-nowrap leading-[22px]"><b class="block text-[22px]">364</b><span class="text-[13px]">Promo Usages</span></span></span>
            <span class="flex h-72 items-center gap-12 rounded-[10px] bg-white/[.04] px-8"><span class="grid size-50 flex-none place-items-center rounded-[8px] bg-[#0c2d12] text-[#27d443]"><Coins size={28} /></span><span class="whitespace-nowrap leading-[22px]"><b class="block text-[22px]">£1,820.00</b><span class="text-[13px]">Revenue Generated</span></span></span>
            <span class="flex h-72 items-center gap-12 rounded-[10px] bg-white/[.04] px-8"><span class="grid size-50 flex-none place-items-center rounded-[8px] bg-[#08263f] text-[#1d9bf0]"><TrendingUp size={28} /></span><span class="whitespace-nowrap leading-[22px]"><b class="block text-[22px]">+18%</b><span class="text-[13px]">Booking Increase</span></span></span>
          </div>
          <svg viewBox="0 0 616 140" class="mt-14 w-full" role="img" aria-label="Promotion performance over the last 30 days">
            <defs><linearGradient id="promoFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e30d19" stop-opacity=".6" /><stop offset="1" stop-color="#e30d19" stop-opacity=".04" /></linearGradient></defs>
            <For each={[100, 80, 60, 40, 20, 0]}>{(v) => <text x="30" y={119 - (v / 100) * 103} fill="#fff" font-size="12.5" text-anchor="end">{v}</text>}</For>
            <path d={`${LINE} L589,115 L44,115Z`} fill="url(#promoFade)" />
            <path d={LINE} fill="none" stroke="#f5222d" stroke-width="2.6" />
            <For each={POINTS}>{([x, y], i) => (i() % 2 === 1 ? <circle cx={x} cy={y} r="3.2" fill="#ff3b47" /> : null)}</For>
            <For each={['Mar 1', 'Mar 5', 'Mar 9', 'Mar 13', 'Mar 17', 'Mar 21', 'Mar 25', 'Mar 29']}>{(l, i) => <text x={44 + (i() * 545) / 7.2 + (i() === 0 ? -8 : 0)} y="136" fill="#fff" font-size="12.5" text-anchor={i() === 0 ? 'start' : 'middle'}>{l}</text>}</For>
          </svg>
        </section>

        <section class="card w-599 flex-none p-16">
          <div class="flex h-30 items-center justify-between"><h2 class="text-[22px]">Recent Referrals</h2><button class="flex items-center gap-6 border-0 bg-transparent text-[15px] text-primary" onClick={preview}>View All<ArrowRight size={17} /></button></div>
          <table class="table mt-14 table-fixed [&_td]:!h-43 [&_td]:!text-[14px] [&_th]:!text-[13.5px]">
            <colgroup><col width="164" /><col width="122" /><col width="92" /><col width="100" /><col width="105" /></colgroup>
            <thead><tr class="[&_th]:!bg-white/[.035]"><th>Referrer</th><th>Referred User</th><th>Reward</th><th class="text-center">Status</th><th>Date</th></tr></thead>
            <tbody>
              <For each={referrals}>{(r) => (
                <tr>
                  <td><span class="flex items-center gap-10"><Photo src={`f-ref-${r.face}`} size={40} />{r.from}</span></td>
                  <td>{r.to}</td><td>£10.00</td>
                  <td class="!text-center"><span class="badge !h-24 !bg-[#17a02d] !px-12 !text-[12.5px]">Credited</span></td>
                  <td class="!text-[13px]">{r.at}</td>
                </tr>
              )}</For>
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
