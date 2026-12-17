import { useNavigate, useParams } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { MapPin, MessageCircleMore, Phone } from 'lucide-solid';
import { CUSTOMER_CANCELLABLE, fmtDay, fmtTime, money } from '@asapgo/shared';
import { api } from '../lib/api';
import { errorText, notifyUser, resetDraft } from '../lib/store';
import type { Booking } from '../lib/types';
import { ServiceCard } from '../components/Booking';
import { Avatar, Button, Header, live, Loaded, Sheet, Stars } from '../components/ui';

export default function BookingDetail() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, { refetch, mutate }] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);
  const [cancelling, setCancelling] = createSignal(false);
  const [reason, setReason] = createSignal('Change of plans');
  const [busy, setBusy] = createSignal(false);

  const cancel = async () => {
    setBusy(true);
    try {
      mutate(await api<Booking>(`/bookings/${params.id}/cancel`, { reason: reason() }));
      setCancelling(false);
      notifyUser('Booking cancelled. Any payment has been refunded.');
    } catch (e) { notifyUser(errorText(e)); }
    setBusy(false);
  };
  const Row = (p: { label: string; value: string }) => <div class="flex justify-between gap-30 border-b border-line py-14 text-[25px]"><b>{p.label}</b><span class="text-right">{p.value}</span></div>;

  return (
    <div class="screen">
      <Header title="Booking Details" />
      <Loaded res={booking} retry={refetch}>{(b) => (
        <>
          <p class="text-center text-muted">{b.reference} · {b.status.replace(/_/g, ' ')}</p>
          <ServiceCard image={b.service?.imageUrl} name={b.service?.name} description={b.service?.description} minutes={b.durationMin} price={money(b.totalPence)} />
          <div class="card mt-24 px-32 py-10">
            <Row label="Date" value={fmtDay(b.startAt)} />
            <Row label="Time" value={fmtTime(b.startAt)} />
            <Row label="Vehicle" value={`${b.vehicle.make} ${b.vehicle.model} (${b.vehicle.registration})`} />
            <Row label="Location" value={`${b.address.line1}, ${b.address.postcode}`} />
            <For each={b.items}>{(i) => <Row label={i.name} value={money(i.pricePence)} />}</For>
            <Show when={b.discountPence}><Row label="Discount" value={`-${money(b.discountPence)}`} /></Show>
            <Show when={b.creditPence}><Row label="Referral credit" value={`-${money(b.creditPence)}`} /></Show>
            <Row label="Total" value={money(b.totalPence)} />
            <Row label="Payment" value={b.payments[0] ? (b.payments[0].status === 'REFUNDED' ? 'Refunded' : 'Paid') : 'Not charged'} />
            <Show when={b.cancelReason}><Row label="Cancelled" value={b.cancelReason!} /></Show>
          </div>
          <Show when={b.driver && b.status !== 'CANCELLED'}>
            <div class="card mt-24 flex items-center gap-24 p-24">
              <Avatar src={b.driver!.avatarUrl} name={b.driver!.name} />
              <span class="flex-1"><b class="block text-[30px]">{b.driver!.name}</b><span class="text-muted">★ {b.driver!.rating?.toFixed(1) ?? 'New'} ({b.driver!.jobs} jobs)</span></span>
              <a class="btn-red grid size-76 place-items-center rounded-full" href={`tel:${b.driver!.phone}`} aria-label="Call provider"><Phone class="size-34" /></a>
              <button class="btn-red grid size-76 place-items-center rounded-full" aria-label="Chat with provider" onClick={() => nav(`/chat/${b.id}`)}><MessageCircleMore class="size-36" /></button>
            </div>
          </Show>
          <Show when={b.review}>
            <div class="card mt-24 p-30"><b>Your review</b><Stars value={b.review!.serviceRating} /><p class="mb-0 text-muted">{b.review!.text}</p></div>
          </Show>
          <div class="mt-36 flex flex-col gap-20">
            <Show when={!['COMPLETED', 'CANCELLED', 'PENDING_PAYMENT'].includes(b.status)}>
              <Button onClick={() => nav(`/tracking/${b.id}`)}><MapPin /> Track Booking</Button>
              <Button kind="dark" onClick={() => nav(`/updates/${b.id}`)}>Service updates</Button>
            </Show>
            <Show when={b.status === 'COMPLETED' && !b.review}><Button onClick={() => nav(`/review/${b.id}`)}>Rate &amp; Review</Button></Show>
            <Show when={['COMPLETED', 'CANCELLED'].includes(b.status) && b.service}>
              <Button kind="dark" onClick={() => { resetDraft({ serviceId: b.service!.id }); nav('/vehicles?book=1'); }}>Book again</Button>
            </Show>
            <Button kind="dark" onClick={() => nav(`/profile/support?booking=${b.id}`)}>Contact Support</Button>
            <Show when={CUSTOMER_CANCELLABLE.includes(b.status)}><Button kind="outline" onClick={() => setCancelling(true)}>Cancel booking</Button></Show>
          </div>
        </>
      )}</Loaded>
      <Show when={cancelling()}>
        <Sheet title="Cancel booking?" onClose={() => setCancelling(false)}>
          <p class="text-muted">Your payment is refunded to the original method. This cannot be undone.</p>
          <label class="field"><span>Reason</span>
            <select onChange={(e) => setReason(e.currentTarget.value)}><For each={['Change of plans', 'Booked by mistake', 'Found another time', 'Other']}>{(r) => <option>{r}</option>}</For></select>
          </label>
          <Button class="mt-30" busy={busy()} onClick={cancel}>Cancel booking</Button>
          <Button kind="dark" class="mt-18" onClick={() => setCancelling(false)}>Keep booking</Button>
        </Sheet>
      </Show>
    </div>
  );
}
