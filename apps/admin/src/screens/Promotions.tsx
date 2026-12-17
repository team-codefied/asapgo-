import { For, Show } from 'solid-js';
import { BarChart3, Gift, Pencil, Plus, Tag, Trash2, Users } from 'lucide-solid';
import type { DPromo } from '@asapgo/shared/demo';
import { DAY, customer, data, day, money, preview, sum } from '../lib/store';
import { AreaChart, Badge, Face, Panel, Stat, Toggle } from '../lib/ui';

const state = (p: DPromo) => (!p.active ? 'Inactive' : p.validTo < new Date().toISOString() ? 'Offline' : 'Active');

export default function Promotions() {
  const used = () => data.bookings.filter((b) => b.status === 'Completed' && b.at > Date.now() - 30 * DAY);
  // The sample data does not link bookings to codes, so usage is every fifth completed booking.
  const redeemed = () => used().filter((b) => Number(b.id.slice(4)) % 5 === 0);
  const points = () => Array.from({ length: 10 }, (_, i) => {
    const from = 30 - i * 3, list = redeemed().filter((b) => b.at > Date.now() - from * DAY && b.at <= Date.now() - (from - 3) * DAY);
    return { label: new Date(Date.now() - from * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), value: list.length };
  });
  const rewards = () => sum(data.referrals, (r) => r.pence);

  return (
    <>
      <div class="flex gap-18">
        <Stat icon={Tag} tint="green" value={data.promos.filter((p) => state(p) === 'Active').length} label="Active Promotions" />
        <Stat icon={Users} tint="blue" value={data.referrals.length} label="Total Referrals" />
        <Stat icon={Gift} tint="yellow" value={money(rewards())} label="Referral Rewards" />
        <Stat icon={BarChart3} tint="red" value={redeemed().length} label="Bookings from Offers" />
      </div>
      <div class="mt-18 grid grid-cols-[1.25fr_1fr] items-start gap-18">
        <Panel title="Promotional Campaigns" right={<button class="red" onClick={preview}><Plus size={16} />Create Promotion</button>}>
          <table class="table">
            <thead><tr><th>Promotion Name</th><th>Discount</th><th>Validity</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              <For each={data.promos} fallback={<tr><td colspan="5" class="text-center text-white/60">No promotions.</td></tr>}>{(p) => (
                <tr>
                  <td class="!py-7"><span class="flex items-center gap-12"><img src={p.imageUrl} alt="" class="h-40 w-58 rounded-[6px] object-cover" /><span><b class="block">{p.title}</b><span class="text-[11.5px] text-white/70">Code {p.code}</span></span></span></td>
                  <td><span class="badge r">{p.type === 'PERCENT' ? `${p.value}% OFF` : `${money(p.value)} OFF`}</span></td>
                  <td class="text-[12px]">{day(Date.parse(p.validFrom))} – {day(Date.parse(p.validTo))}</td>
                  <td><Toggle label={`${p.code} active`} on={p.active} onChange={preview} /></td>
                  <td>
                    <span class="flex gap-8">
                      <button class="icon" aria-label={`Edit ${p.code}`} onClick={preview}><Pencil size={14} /></button>
                      <button class="icon !text-primary" aria-label={`Delete ${p.code}`} onClick={preview}><Trash2 size={14} /></button>
                    </span>
                  </td>
                </tr>
              )}</For>
            </tbody>
          </table>
        </Panel>
        <Panel title="Referral Program">
          <div class="relative h-180 overflow-hidden rounded-[10px] bg-[linear-gradient(100deg,#14090b,#4a0209_70%,#20060a)] p-26">
            <img src="/img/gift.png" alt="" class="absolute bottom-0 right-0 h-full mix-blend-lighten" />
            <b class="block text-[20px]">Refer a Friend & Get</b>
            <b class="block text-[36px] text-primary">{money(data.referral.rewardPence)} Credit</b>
            <span class="block w-200">Your friend gets {data.referral.friendPercent}% OFF on their first booking.</span>
          </div>
          <form class="mt-12" onSubmit={(e) => { e.preventDefault(); preview(); }}>
            <div class="flex items-center justify-between border-b border-white/8 py-10"><span>Referral Program</span><span class="flex items-center gap-10">{data.referral.enabled ? 'Enabled' : 'Disabled'}<Toggle label="Referral programme enabled" on={data.referral.enabled} onChange={preview} /></span></div>
            <label class="flex items-center justify-between border-b border-white/8 py-6"><span>Referral Reward (£)</span><input class="input !h-30 w-110 text-right" readOnly type="number" step="0.01" value={(data.referral.rewardPence / 100).toFixed(2)} /></label>
            <label class="flex items-center justify-between border-b border-white/8 py-6"><span>Friend Discount (%)</span><input class="input !h-30 w-110 text-right" readOnly type="number" value={data.referral.friendPercent} /></label>
            <button class="ghost mt-12 w-full">Save referral settings</button>
          </form>
        </Panel>
      </div>
      <div class="mt-18 grid grid-cols-2 items-start gap-18">
        <Panel title="Promotion Performance" right={<span class="text-white/70">Last 30 Days</span>}>
          <div class="mb-10 flex gap-10">
            <Stat icon={Tag} tint="red" value={redeemed().length} label="Promo Usages" />
            <Stat icon={BarChart3} tint="green" value={money(sum(redeemed(), (b) => b.amount))} label="Revenue Generated" />
          </div>
          <AreaChart values={points().map((p) => p.value)} labels={points().map((p) => p.label)} />
        </Panel>
        <Panel title="Recent Referrals">
          <table class="table">
            <thead><tr><th>Referrer</th><th>Referred User</th><th>Reward</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              <For each={data.referrals.slice(0, 6)}>{(r) => (
                <tr>
                  <td><span class="flex items-center gap-10"><Show when={customer(r.referrer)}>{(c) => <><Face src={c().avatar} name={c().name} />{c().name}</>}</Show></span></td>
                  <td>{customer(r.referred)?.name}</td><td>{money(r.pence)}</td><td><Badge text="Credited" /></td><td>{day(r.at)}</td>
                </tr>
              )}</For>
            </tbody>
          </table>
        </Panel>
      </div>
    </>
  );
}
