import { useNavigate } from '@solidjs/router';
import { createResource, createSignal, For, Show } from 'solid-js';
import { ArrowRight, CalendarDays, CarFront as Car, Check, Clock, CreditCard, Gift, MapPin, Pencil, ShieldCheck } from 'lucide-solid';
import { clock, fmtDay, londonToUtc, money } from '@asapgo/shared';
import { api } from '../lib/api';
import { Apple, Google, LockSolid, PayPal, TicketSolid } from '../components/icons';
import { draft, errorText, newKey, notifyUser, setDraft } from '../lib/store';
import type { Address, Booking, Quote, Vehicle } from '../lib/types';
import { ServiceCard } from '../components/Booking';
import { BackButton, Button, live, Loaded, Logo, Sheet, Streaks } from '../components/ui';

export default function Checkout() {
  const nav = useNavigate();
  if (!draft.serviceId || draft.startMin === null || !draft.addressId) queueMicrotask(() => nav('/services', { replace: true }));
  const [vehicles] = live(() => api<Vehicle[]>('/vehicles'));
  const [addresses] = live(() => api<Address[]>('/addresses'));
  const [method, setMethod] = createSignal<'card' | 'paypal' | 'google_pay'>('card');
  const [code, setCode] = createSignal(draft.promoCode);
  const [useSub, setUseSub] = createSignal(false);
  const [sheet, setSheet] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  // One booking per checkout visit; a new key is issued when its contents change.
  let key = newKey();

  const vehicle = () => vehicles()?.find((v) => v.id === draft.vehicleId) ?? vehicles()?.find((v) => v.isPrimary);
  const address = () => addresses()?.find((a) => a.id === draft.addressId);
  const request = () => vehicle() && { serviceId: draft.serviceId, vehicleId: vehicle()!.id, addonIds: [...draft.addonIds], promoCode: draft.promoCode || undefined, useSubscription: useSub() || undefined };
  const [quote, { refetch }] = createResource(request, (body) => api<Quote>('/quote', body));
  const [hasSub] = createResource(() => vehicle() && draft.serviceId, async () => {
    try { await api('/quote', { ...request(), useSubscription: true, promoCode: undefined }); return true; } catch { return false; }
  });

  const apply = (value: string) => { key = newKey(); setDraft({ promoCode: value.trim().toUpperCase() }); setCode(value.trim().toUpperCase()); };

  const pay = async (token: string) => {
    setSheet(false);
    setBusy(true);
    try {
      const booking = await api<Booking>('/bookings', { ...request(), promoCode: quote()!.promoError ? undefined : draft.promoCode || undefined, addressId: draft.addressId, date: draft.date, startMin: draft.startMin, idempotencyKey: key });
      await api(`/bookings/${booking.id}/pay`, { method: useSub() ? 'subscription' : method(), token, idempotencyKey: `${key}-${token === 'tok_sandbox_ok' ? 'p' : newKey()}` });
      setDraft({ promoCode: '', startMin: null, serviceId: '', addonIds: [] });
      nav(`/confirmed/${booking.id}`, { replace: true });
    } catch (e) {
      notifyUser(errorText(e));
      // A released or expired hold needs a fresh booking next time.
      if (/expired|no longer|cancelled/i.test(errorText(e))) key = newKey();
    }
    setBusy(false);
  };

  const methods = [
    ['card', 'Card Payment'], ['paypal', 'PayPal'], ['google_pay', 'Google Pay'],
  ] as const;
  const rows = () => [
    [Car, 'Vehicle', vehicle() ? <>{vehicle()!.make} {vehicle()!.model} <span class="text-muted">({vehicle()!.registration})</span></> : '…'],
    [CalendarDays, 'Date', fmtDay(londonToUtc(draft.date, 720))],
    [Clock, 'Time', clock(draft.startMin ?? 0)],
  ] as const;

  return (
    <div class="screen">
      <Streaks />
      <div class="relative h-201">
        <BackButton class="absolute left-13 top-12" />
        <div class="flex justify-center pt-13"><Logo class="w-164" /></div>
        <h1 class="m-0 mt-10 text-center text-[43px] font-bold">Payment Checkout</h1>
        <p class="m-0 mt-2 text-center text-[24px]">Review your booking and complete the payment</p>
      </div>

      <Loaded res={quote} retry={refetch}>{(q) => (
        <>
          <ServiceCard class="-mx-5" image={q.service.imageUrl} name={q.service.name} description={q.service.description} minutes={q.durationMin} price={money(q.subtotalPence, false)} />

          <div class="card -mx-5 mt-19 px-30 py-6">
            <For each={rows()}>
              {([Icon, label, value]) => (
                <div class="flex h-57 items-center">
                  <Icon class="mr-30 size-38 flex-none" />
                  <div class="flex h-full flex-1 items-center border-b border-line text-[24px]"><b class="w-260">{label}</b><span>{value}</span></div>
                </div>
              )}
            </For>
            <div class="flex h-84 items-center">
              <MapPin class="mr-30 size-38 flex-none" />
              <b class="w-260 text-[24px]">Service Location</b>
              <span class="min-w-0 flex-1 text-[24px]">{address()?.line1},<br />{address()?.city}, UK, {address()?.postcode}</span>
              <button class="flex items-center gap-8 border-0 bg-transparent p-0 text-[23px] text-primary" onClick={() => nav('/location')}><Pencil class="size-28" />Edit</button>
            </div>
          </div>

          <div class="card -mx-5 mt-18 px-26 py-22">
            <div class="flex items-center gap-18">
              <TicketSolid class="size-54 flex-none text-primary" />
              <b class="flex-1 text-[25px]">Promo Code</b>
              <div class="flex h-58 w-290 items-center rounded-[18px] border-[1.5px] border-line bg-surface px-28">
                <input class="w-full text-[27px] uppercase" aria-label="Promo code" placeholder="Enter code" value={code()} onInput={(e) => setCode(e.currentTarget.value)} />
                <Show when={draft.promoCode && !q.promoError && !q.subscription}><span class="grid size-36 flex-none place-items-center rounded-full bg-success text-white"><Check class="size-24" stroke-width={4} /></span></Show>
              </div>
              <button class="btn-outline-red h-48 w-120 rounded-[14px] text-[22px] text-primary" onClick={() => apply(draft.promoCode && code() === draft.promoCode ? '' : code())}>
                {draft.promoCode && code() === draft.promoCode ? 'Remove' : 'Apply'}
              </button>
            </div>
            <Show when={q.promoError}><p class="mb-0 mt-14 text-[22px] text-primary" role="alert">{q.promoError}</p></Show>
            <Show when={q.discountPence && !q.subscription}>
              <div class="mt-18 flex h-51 items-center gap-22 rounded-[16px] border-[1.5px] border-success/40 bg-success/20 px-24 text-[22px]"><Gift class="size-32" />{q.discountLabel} discount applied!</div>
            </Show>
            <Show when={hasSub()}>
              <label class="mt-18 flex items-center gap-18 text-[24px]"><input type="checkbox" class="size-34 accent-primary" checked={useSub()} onChange={(e) => { key = newKey(); setUseSub(e.currentTarget.checked); }} />Use a subscription wash</label>
            </Show>
          </div>

          <div class="card -mx-5 mt-18 px-32 py-14 text-[25px]">
            <div class="flex h-56 items-center justify-between border-b border-line"><span>Service Amount</span><b>{money(q.subtotalPence)}</b></div>
            <Show when={q.discountPence}><div class="flex h-56 items-center justify-between border-b border-line text-success"><span>{q.subscription ? q.subscription.name : `Discount (${q.discountLabel})`}</span><b>-{money(q.discountPence)}</b></div></Show>
            <Show when={q.creditPence}><div class="flex h-56 items-center justify-between border-b border-line text-success"><span>Referral credit</span><b>-{money(q.creditPence)}</b></div></Show>
            <div class="flex h-72 items-center justify-between"><b class="text-[32px]">Total Payable</b><b class="text-[38px] text-primary">{money(q.totalPence)}</b></div>
          </div>

          <div class="card -mx-5 mt-18 px-14 pb-18 pt-14">
            <b class="block px-10 pb-14 text-[30px]">Select Payment Method</b>
            <div class="flex flex-col gap-9">
              <For each={methods}>
                {([id, label]) => (
                  <button class={`flex h-72 items-center gap-32 rounded-[22px] px-28 text-left text-[26px] ${method() === id ? 'btn-outline-red' : 'btn-dark'}`} role="radio" aria-checked={method() === id} onClick={() => setMethod(id)}>
                    <span class="grid w-46 place-items-center">
                      {id === 'card' ? <CreditCard class="size-46" /> : id === 'paypal' ? <PayPal class="size-48" /> : <Google class="size-44" />}
                    </span>
                    <span class="flex-1 font-medium">{label}</span>
                    <Show when={id === 'card'}>
                      <b class="text-[22px] italic">VISA</b><span class="flex"><i class="size-28 rounded-full bg-[#eb001b]" /><i class="-ml-10 size-28 rounded-full bg-[#f79e1b]/90" /></span><b class="flex items-center gap-3 text-[21px]"><Apple class="size-24" />Pay</b>
                    </Show>
                    <span class={`grid size-40 place-items-center rounded-full border-[3px] ${method() === id ? 'border-primary' : 'border-fg/80'}`}>
                      <Show when={method() === id}><span class="size-20 rounded-full bg-primary" /></Show>
                    </span>
                  </button>
                )}
              </For>
            </div>
          </div>

          <Button class="mt-36 !h-92 !text-[33px]" busy={busy()} disabled={!vehicle() || !address()} onClick={() => (q.totalPence === 0 ? pay('tok_sandbox_ok') : setSheet(true))}>
            <LockSolid class="size-40" /> {q.totalPence ? `Pay ${money(q.totalPence)} Securely` : 'Confirm Booking'} <ArrowRight class="size-40" />
          </Button>
          <p class="mb-0 mt-24 flex items-center justify-center gap-14 text-[22px]"><ShieldCheck class="size-36" />Your payment is secure and encrypted</p>

          <Show when={sheet()}>
            <Sheet title="Sandbox payment" onClose={() => setSheet(false)}>
              <p class="text-muted">This is a test gateway. No money moves and no card details are collected.</p>
              <p class="text-[34px]">Amount: <b>{money(q.totalPence)}</b></p>
              <Button onClick={() => pay('tok_sandbox_ok')}>Approve payment</Button>
              <Button kind="dark" class="mt-18" onClick={() => pay('tok_sandbox_decline')}>Simulate a decline</Button>
            </Sheet>
          </Show>
        </>
      )}</Loaded>
    </div>
  );
}
