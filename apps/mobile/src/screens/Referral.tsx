import { createSignal, For, Show } from 'solid-js';
import { CalendarCheck, ChevronRight, Coins, Copy, Gift, Info, Paperclip, Share, TicketPercent, UserPlus, Users } from 'lucide-solid';
import { fmtDay, money } from '@asapgo/shared';
import { api } from '../lib/api';
import { copyText, shareText } from '../lib/native';
import { notifyUser } from '../lib/store';
import { Button, Header, live, Loaded, Sheet } from '../components/ui';

type Data = { code: string; url: string; rewardPence: number; friendPercent: number; creditPence: number; stats: { referred: number; completed: number; earnedPence: number }; history: { id: string; name: string; amountPence: number; createdAt: string }[] };

export default function Referral() {
  const [data, { refetch }] = live(() => api<Data>('/referrals'), ['notification']);
  const [sheet, setSheet] = createSignal<'history' | 'terms' | null>(null);
  const copy = (text: string, label: string) => copyText(text).then(() => notifyUser(`${label} copied`));

  return (
    <div class="screen">
      <Header title="Referral Program" subtitle="Invite friends, earn rewards, and save more on services" />
      <Loaded res={data} retry={refetch}>{(d) => {
        const reward = money(d.rewardPence, false);
        const steps = [
          [UserPlus, '1. Invite Friends', 'Share your unique referral link'],
          [TicketPercent, '2. They Book', `Your friend gets ${d.friendPercent}% OFF`],
          [Gift, '3. You Earn', `Get ${reward} credit after their service`],
        ] as const;
        const stats = [[Users, String(d.stats.referred), 'Friends Referred'], [CalendarCheck, String(d.stats.completed), 'Completed Bookings'], [Coins, money(d.stats.earnedPence, false), 'Total Earned']] as const;
        return (
          <>
            <div class="relative mt-20 h-278">
              <img src="/img/gift.png" alt="" class="absolute -right-24 top-0 w-356 mix-blend-lighten [mask-image:radial-gradient(closest-side,#000_72%,transparent)]" />
              <div class="relative pl-10 pt-20">
                <b class="block text-[37px]">Refer a Friend &amp; Get</b>
                <b class="block text-[60px] leading-[72px]"><span class="text-primary">{reward}</span> Credit</b>
                <p class="m-0 mt-8 text-[27px] leading-[35px]">Your friend gets {d.friendPercent}% OFF<br />on their first booking!</p>
              </div>
            </div>
            <div class="-mx-14 grid grid-cols-3 gap-17">
              <For each={steps}>{([Icon, title, sub]) => (
                <div class="card flex h-207 flex-col items-center px-14 pt-22 text-center">
                  <Icon class="size-58 text-primary" stroke-width={1.8} /><b class="mt-16 text-[24px]">{title}</b><span class="mt-6 text-[21px] leading-[26px] text-muted">{sub}</span>
                </div>
              )}</For>
            </div>
            <div class="card -mx-14 mt-26 h-276 px-22 pt-20">
              <b class="block text-[31px]">Your Referral Link</b>
              <div class="mt-14 flex h-71 items-center gap-18 rounded-[22px] border-[1.5px] border-line pl-22 pr-2">
                <Paperclip class="size-34 flex-none" /><span class="min-w-0 flex-1 select-all truncate text-[25px]">{d.url}</span>
                <button class="btn-outline-red grid size-67 flex-none place-items-center rounded-[18px]" aria-label="Copy referral link" onClick={() => copy(d.url, 'Link')}><Copy class="size-32" /></button>
              </div>
              <Button class="-mx-6 mt-22 !h-87 !w-[calc(100%+0.12rem)]" onClick={() => shareText('ASAP GO', `Get ${d.friendPercent}% off your first ASAP GO car wash with my code ${d.code}`, d.url)}><Share class="size-42" />Share Referral Link</Button>
            </div>
            <div class="card -mx-14 mt-24 h-260 px-22 pt-20">
              <b class="block text-[31px]">Your Referral Stats</b>
              <div class="mt-22 grid grid-cols-3">
                <For each={stats}>{([Icon, value, label], i) => (
                  <div class={`flex flex-col items-center ${i() ? 'border-l border-line' : ''}`}><Icon class="size-52 text-primary" stroke-width={1.8} /><b class="mt-10 text-[34px]">{value}</b><span class="text-[22px]">{label}</span></div>
                )}</For>
              </div>
              <Show when={d.creditPence}><p class="m-0 mt-8 text-center text-[20px] text-success">{money(d.creditPence)} credit ready to use at checkout</p></Show>
            </div>
            <button class="card -mx-14 mt-24 flex h-118 w-[calc(100%+0.28rem)] items-center gap-28 px-38 text-left" onClick={() => setSheet('history')}>
              <Gift class="size-56 flex-none text-primary" />
              <span class="flex-1"><b class="block text-[29px]">Referral Rewards History</b><span class="text-[22px] text-muted">View your earned credits and transactions</span></span>
              <ChevronRight class="size-38" />
            </button>
            <button class="card -mx-14 mt-31 flex h-84 w-[calc(100%+0.28rem)] items-center gap-24 px-40 text-left !rounded-[26px]" onClick={() => setSheet('terms')}>
              <Info class="size-42" /><b class="flex-1 text-[25px] font-medium">Program Terms &amp; Conditions</b><ChevronRight class="size-38" />
            </button>
            <Show when={sheet() === 'history'}>
              <Sheet title="Rewards history" onClose={() => setSheet(null)}>
                <For each={d.history} fallback={<p class="text-muted">No rewards yet.</p>}>{(r) => <div class="flex justify-between border-b border-line py-18"><span>{r.name}<span class="block text-[21px] text-muted">{fmtDay(r.createdAt)}</span></span><b class="text-success">+{money(r.amountPence)}</b></div>}</For>
              </Sheet>
            </Show>
            <Show when={sheet() === 'terms'}>
              <Sheet title="Terms & conditions" onClose={() => setSheet(null)}>
                <ul class="text-muted">
                  <li>Your friend must be a new customer and register with your code.</li>
                  <li>They get {d.friendPercent}% off their first booking. It cannot be combined with a larger offer.</li>
                  <li>You get {reward} credit once their first service is completed, one reward per friend.</li>
                  <li>Credit is applied automatically at checkout and has no cash value.</li>
                </ul>
              </Sheet>
            </Show>
          </>
        );
      }}</Loaded>
    </div>
  );
}
