import { A, useNavigate, useParams } from '@solidjs/router';
import { createEffect, createSignal, For, onCleanup, Show } from 'solid-js';
import { CheckCheck, Paperclip, Phone, Send, Smile, Video } from 'lucide-solid';
import { fmtDay, fmtTime, londonDate } from '@asapgo/shared';
import { api, onEvent, upload, user } from '../lib/api';
import { asset } from '../lib/config';
import { pickPhoto } from '../lib/native';
import { errorText, notifyUser } from '../lib/store';
import type { Booking, Message } from '../lib/types';
import { Avatar, BackButton, Header, live, Loaded, Logo, Streaks, TabBar } from '../components/ui';

type Convo = { bookingId: string; name: string; avatarUrl: string | null; service: string; status: string; last: Message | null; unread: number };

export function Messages() {
  const [list, { refetch }] = live(() => api<Convo[]>('/conversations'), ['message', 'booking']);
  return (
    <div class="screen has-tabs">
      <Header title="Messages" subtitle="Chat with your service providers" />
      <Loaded res={list} retry={refetch} empty="Chats appear once a provider is assigned to your booking.">{(items) => (
        <div class="mt-30 flex flex-col gap-18">
          <For each={items}>{(c) => (
            <A href={`/chat/${c.bookingId}`} class="card flex items-center gap-24 p-24 text-fg no-underline">
              <Avatar src={c.avatarUrl} name={c.name} />
              <span class="min-w-0 flex-1"><b class="block text-[29px]">{c.name}</b><span class="block truncate text-[23px] text-muted">{c.last ? c.last.body || 'Photo' : c.service}</span></span>
              <Show when={c.unread}><span class="grid size-40 place-items-center rounded-full bg-primary text-[20px] text-white">{c.unread}</span></Show>
            </A>
          )}</For>
        </div>
      )}</Loaded>
      <TabBar active="/messages" />
    </div>
  );
}

export function Chat() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);
  const [messages, { refetch, mutate }] = live(() => api<Message[]>(`/bookings/${params.id}/messages`), ['read']);
  const [text, setText] = createSignal('');
  const [emoji, setEmoji] = createSignal(false);
  const [sending, setSending] = createSignal(false);
  let end!: HTMLDivElement;

  onCleanup(onEvent((e, p) => {
    if (e !== 'message' || p.bookingId !== params.id) return;
    mutate((list = []) => (list.some((m) => m.id === p.message.id) ? list : [...list, p.message]));
    if (p.message.senderId !== user()?.id) void refetch(); // marks it read
  }));
  createEffect(() => { if (messages.latest?.length) setTimeout(() => end?.scrollIntoView({ block: 'end' }), 30); });

  const send = async (images: string[] = []) => {
    const body = images.length ? '' : text().trim();
    if (!body && !images.length) return;
    setSending(true);
    try {
      const m = await api<Message>(`/bookings/${params.id}/messages`, { body, images });
      mutate((list = []) => (list.some((x) => x.id === m.id) ? list : [...list, m]));
      if (!images.length) setText('');
      setEmoji(false);
    } catch (e) { notifyUser(errorText(e)); }
    setSending(false);
  };
  const attach = async () => {
    try {
      const photo = await pickPhoto();
      if (photo) { setSending(true); await send([await upload(photo)]); }
    } catch (e) { notifyUser(errorText(e)); setSending(false); }
  };

  const driverView = () => user()?.role === 'DRIVER';
  const other = () => {
    const b = booking.latest;
    return !b ? null : driverView() ? b.customer : b.driver;
  };

  return (
    <div class="screen !pb-170">
      <Streaks />
      <div class="relative">
        <BackButton class="absolute left-9 top-13" />
        <div class="flex justify-center pt-15"><Logo class="w-164" /></div>
        <div class="mt-22 flex h-124 items-center gap-24 px-8">
          <Avatar src={other()?.avatarUrl} name={other()?.name ?? '?'} class="size-118" />
          <div class="min-w-0 flex-1">
            <h1 class="m-0 text-[36px] font-bold leading-[42px]">{driverView() ? 'Chat with Customer' : 'Chat with Provider'}</h1>
            <p class="m-0 flex items-center gap-12 text-[27px]"><i class="size-20 rounded-full bg-[#0ca30c]" />{other()?.name}</p>
            <p class="m-0 text-[25px] text-muted">{driverView() ? 'Your Customer' : 'Your Service Provider'}</p>
          </div>
          <Show when={other()}><a class="btn-red grid size-78 flex-none place-items-center rounded-full" href={`tel:${other()!.phone}`} aria-label="Call"><Phone class="size-40" fill="currentColor" /></a></Show>
          <button class="btn-red grid size-78 flex-none place-items-center rounded-full" aria-label="Video call" onClick={() => notifyUser("Video calls aren't available yet. Use the call button.")}><Video class="size-42" fill="currentColor" /></button>
        </div>
      </div>

      <Show when={booking.latest}>
        {(b) => (
          <button class="card -mx-10 mt-14 flex h-116 w-[calc(100%+0.2rem)] items-center gap-27 pl-20 pr-18 text-left" onClick={() => nav(driverView() ? `/driver/job/${b().id}` : `/updates/${b().id}`)}>
            <img src={asset(b().service?.imageUrl)} alt="" class="h-90 w-172 rounded-[14px] object-cover" />
            <span class="min-w-0 flex-1"><b class="block text-[32px]">{b().service?.name}</b><span class="text-[25px]">{b().vehicle.make} {b().vehicle.model} ({b().vehicle.registration})</span></span>
            <span class="flex h-48 items-center gap-10 rounded-full border-[1.5px] border-primary px-16 text-[22px] text-primary"><i class="size-16 rounded-full bg-current" />{b().status === 'COMPLETED' ? 'Completed' : ['IN_PROGRESS', 'FINAL_INSPECTION'].includes(b().status) ? 'In Progress' : 'Scheduled'}</span>
          </button>
        )}
      </Show>

      <Loaded res={messages} retry={refetch}>{(list) => (
        <div class="mt-24 flex flex-col gap-22 pb-10">
          <Show when={!list.length}><p class="text-center text-muted">Say hello to get started.</p></Show>
          <For each={list}>
            {(m, i) => {
              const mine = m.senderId === user()?.id;
              const day = londonDate(new Date(m.createdAt));
              const newDay = () => i() === 0 || londonDate(new Date(list[i() - 1]!.createdAt)) !== day;
              return (
                <>
                  <Show when={newDay()}>
                    <div class="flex items-center gap-0 text-[22px] text-muted"><i class="h-1.5 flex-1 bg-line" /><span class="rounded-full bg-surface px-24 py-6">{day === londonDate(new Date()) ? 'Today' : fmtDay(m.createdAt, false)}</span><i class="h-1.5 flex-1 bg-line" /></div>
                  </Show>
                  <div class={`flex items-start gap-22 ${mine ? 'justify-end' : ''}`}>
                    <Show when={!mine}><Avatar src={other()?.avatarUrl} name={other()?.name ?? '?'} class="mt-6 size-68" /></Show>
                    <div class={m.images.length ? "w-628" : "max-w-520"}>
                      <Show when={m.body}>
                        <div class={`rounded-[24px] px-25 pb-8 pt-14 text-[27px] leading-[33px] ${mine ? 'bg-[#c40d17] text-white' : 'card !rounded-[24px]'}`}>
                          <span class="whitespace-pre-wrap break-words">{m.body}</span>
                          <div class="flex items-center justify-end gap-8 text-[19px]">{fmtTime(m.createdAt).replace(/^0/, '')}<Show when={mine}><CheckCheck class={`size-28 ${m.readAt ? 'text-[#5ac8ff]' : 'opacity-70'}`} aria-label={m.readAt ? 'Read' : 'Sent'} /></Show></div>
                        </div>
                      </Show>
                      <Show when={m.images.length}>
                        <div class="grid grid-cols-3 gap-14"><For each={m.images}>{(src) => <span><img src={asset(src)} alt="Shared photo" class="h-158 w-full rounded-[20px] border border-line object-cover" /></span>}</For></div>
                        <div class="mt-6 text-right text-[19px] text-muted">{fmtTime(m.createdAt).replace(/^0/, '')}</div>
                      </Show>
                    </div>
                  </div>
                </>
              );
            }}
          </For>
          <div ref={end} />
        </div>
      )}</Loaded>

      <form class="fixed bottom-0 left-1/2 z-20 w-full max-w-[8.33333in] -translate-x-1/2 bg-bg px-12 pb-[calc(var(--sab)+34px)] pt-10" onSubmit={(e) => { e.preventDefault(); void send(); }}>
        <Show when={emoji()}><div class="card mb-10 flex justify-between p-18 text-[40px]"><For each={['👍', '👋', '🙏', '✅', '🚗', '✨', '😊', '⏱️']}>{(x) => <button type="button" class="border-0 bg-transparent p-0" onClick={() => setText(text() + x)}>{x}</button>}</For></div></Show>
        <div class="btn-dark flex h-109 items-center gap-18 rounded-full pl-30 pr-12">
          <button type="button" class="border-0 bg-transparent p-0" aria-label="Attach photo" disabled={sending()} onClick={attach}><Paperclip class="size-44" /></button>
          <div class="flex h-74 min-w-0 flex-1 items-center rounded-full border-[1.5px] border-line px-24">
            <input class="flex-1 text-[27px]" placeholder="Type a message..." aria-label="Message" maxlength={1000} value={text()} onInput={(e) => setText(e.currentTarget.value)} />
            <button type="button" class="border-0 bg-transparent p-0" aria-label="Emoji" onClick={() => setEmoji(!emoji())}><Smile class="size-42" /></button>
          </div>
          <button type="submit" class="btn-red grid size-74 flex-none place-items-center rounded-full" aria-label="Send" disabled={sending()}><Send class="size-38" fill="currentColor" /></button>
        </div>
      </form>
    </div>
  );
}
