/** Profile sub-pages. No reference mockups exist, so they reuse the design system. */
import { useNavigate, useSearchParams } from '@solidjs/router';
import { createSignal, For, onMount, Show } from 'solid-js';
import { Trash2 } from 'lucide-solid';
import { fmtDay, fmtTime, money, profileSchema, supportSchema } from '@asapgo/shared';
import { api, reloadUser, user } from '../lib/api';
import { errorText, notifyUser } from '../lib/store';
import type { Address, Booking } from '../lib/types';
import { Avatar, Button, Header, live, Loaded, Logo } from '../components/ui';
import { APP_VERSION, changeAvatar, savePrefs } from './Profile';

export function EditProfile() {
  const nav = useNavigate();
  const [name, setName] = createSignal(user()?.name ?? '');
  const [phone, setPhone] = createSignal(user()?.phone ?? '');
  const save = async (e: Event) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse({ name: name(), phone: phone() });
    if (!parsed.success) return notifyUser('Check your name and phone number');
    await savePrefs(parsed.data);
    notifyUser('Profile saved');
    nav(-1);
  };
  return (
    <div class="screen">
      <Header title="Edit Profile" />
      <button class="mx-auto mt-30 block border-0 bg-transparent" onClick={changeAvatar}><Avatar src={user()?.avatarUrl} name={user()?.name ?? '?'} class="size-180" /><span class="mt-12 block text-primary">Change photo</span></button>
      <form onSubmit={save} novalidate>
        <label class="field"><span>Full name</span><input value={name()} onInput={(e) => setName(e.currentTarget.value)} /></label>
        <label class="field"><span>Phone</span><input type="tel" value={phone()} onInput={(e) => setPhone(e.currentTarget.value)} /></label>
        <label class="field"><span>Email (contact support to change)</span><input value={user()?.email ?? ''} disabled /></label>
        <Button type="submit" class="mt-40">Save changes</Button>
      </form>
    </div>
  );
}

export function Addresses() {
  const nav = useNavigate();
  const [list, { refetch, mutate }] = live(() => api<Address[]>('/addresses'));
  return (
    <div class="screen">
      <Header title="Saved Addresses" />
      <Loaded res={list} retry={refetch} empty="No saved addresses yet.">{(items) => (
        <For each={items}>{(a) => (
          <div class="card mt-24 flex items-center gap-20 p-28">
            <span class="flex-1"><b class="block text-[29px]">{a.label}</b><span class="text-[23px] text-muted">{a.line1}, {a.city} {a.postcode}</span></span>
            <button class="round-btn size-70" aria-label={`Delete ${a.label}`} onClick={async () => { try { if (confirm('Delete this address?')) mutate(await api<Address[]>(`/addresses/${a.id}`, undefined, 'DELETE')); } catch (e) { notifyUser(errorText(e)); } }}><Trash2 class="size-32 text-primary" /></button>
          </div>
        )}</For>
      )}</Loaded>
      <Button class="mt-36" onClick={() => nav('/location')}>Add new address</Button>
    </div>
  );
}

export function Payments() {
  const [list, { refetch }] = live(() => api<Booking[]>('/bookings'));
  return (
    <div class="screen">
      <Header title="Payments" />
      <div class="card mt-30 p-28 text-[24px]">
        <b class="block">Payment methods</b>
        <p class="mb-0 text-muted">Card, PayPal and Google Pay are chosen at checkout. Card details are held by the payment provider and never stored by ASAP GO. This Alpha uses a sandbox gateway.</p>
        <Show when={user()?.customer?.creditPence}><p class="mb-0 text-success">Referral credit available: {money(user()!.customer!.creditPence)}</p></Show>
      </div>
      <h3 class="text-[30px]">History</h3>
      <Loaded res={list} retry={refetch}>{(all) => (
        <For each={all.filter((b) => b.payments.length)} fallback={<p class="text-muted">No payments yet.</p>}>
          {(b) => (
            <div class="card mt-18 flex items-center justify-between gap-20 p-24">
              <span><b class="block">{b.service?.name}</b><span class="text-[21px] text-muted">{fmtDay(b.payments[0]!.createdAt)} · {b.payments[0]!.method.replace('_', ' ')} · {b.payments[0]!.status === 'REFUNDED' ? 'refunded' : 'paid'}</span></span>
              <b class="text-[30px]">{money(b.payments[0]!.amountPence)}</b>
            </div>
          )}
        </For>
      )}</Loaded>
    </div>
  );
}

const FAQ = [
  ['Can I cancel a booking?', 'Yes, until your provider sets off. Open the booking and choose Cancel booking; your payment is refunded.'],
  ['Do you bring water and power?', 'Our providers arrive equipped. We only need safe access to your vehicle.'],
  ['How do I use a promo code?', 'Enter it at checkout and tap Apply. One code per booking.'],
];

export function Support() {
  const [params] = useSearchParams<{ booking?: string }>();
  const [tickets, { refetch }] = live(() => api<{ id: string; subject: string; status: string; createdAt: string }[]>('/support'));
  const [subject, setSubject] = createSignal('');
  const [message, setMessage] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const send = async (e: Event) => {
    e.preventDefault();
    const parsed = supportSchema.safeParse({ subject: subject(), message: message(), bookingId: params.booking });
    if (!parsed.success) return notifyUser('Add a subject and a few words about the problem');
    setBusy(true);
    try {
      await api('/support', parsed.data);
      setSubject(''); setMessage('');
      notifyUser('Message sent. Our team will reply by email.');
      await refetch();
    } catch (err) { notifyUser(errorText(err)); }
    setBusy(false);
  };
  return (
    <div class="screen">
      <Header title="Help & Support" />
      <For each={FAQ}>{([q, a]) => <details class="card mt-18 p-24"><summary class="font-semibold">{q}</summary><p class="mb-0 text-muted">{a}</p></details>}</For>
      <form onSubmit={send} novalidate class="mt-30">
        <h3 class="mb-0 text-[30px]">Contact us</h3>
        <label class="field"><span>Subject</span><input value={subject()} onInput={(e) => setSubject(e.currentTarget.value)} /></label>
        <label class="field"><span>Message</span><textarea value={message()} onInput={(e) => setMessage(e.currentTarget.value)} /></label>
        <Button type="submit" class="mt-30" busy={busy()}>Send message</Button>
      </form>
      <For each={tickets()}>{(t) => <div class="card mt-18 p-24"><b>{t.subject}</b><span class="block text-[21px] text-muted">{t.status} · {fmtDay(t.createdAt)}</span></div>}</For>
    </div>
  );
}

export function About() {
  return (
    <div class="screen">
      <Header title="About ASAP GO" />
      <div class="card mt-36 p-36 text-center">
        <Logo class="mx-auto w-300" />
        <p>Your car. Our standards.</p>
        <p class="text-muted">Premium car washing and detailing at your doorstep.</p>
        <p class="mb-0 text-muted">Version {APP_VERSION} (Alpha)</p>
      </div>
      <p class="text-center text-[21px] text-muted">Maps © OpenStreetMap contributors. Routing by OSRM.</p>
    </div>
  );
}

export function Notifications() {
  const nav = useNavigate();
  const [list, { refetch }] = live(() => api<{ id: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string }[]>('/notifications'), ['notification']);
  onMount(() => void api('/notifications/read', {}).then(() => reloadUser()).catch(() => {}));
  return (
    <div class="screen">
      <Header title="Notifications" />
      <Loaded res={list} retry={refetch} empty="You're all caught up.">{(items) => (
        <For each={items}>{(n) => (
          <button class={`card mt-18 w-full p-26 text-left ${n.readAt ? '' : 'card-hot'}`} onClick={() => n.link && nav(n.link)}>
            <b class="block text-[27px]">{n.title}</b><span class="block text-[23px] text-muted">{n.body}</span><span class="text-[19px] text-muted">{fmtDay(n.createdAt, false)} · {fmtTime(n.createdAt)}</span>
          </button>
        )}</For>
      )}</Loaded>
    </div>
  );
}
