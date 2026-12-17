import { useNavigate, useParams } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { CalendarDays, Camera, Check, X } from 'lucide-solid';
import { fmtDay, fmtTime, reviewSchema } from '@asapgo/shared';
import { api, upload } from '../lib/api';
import { asset } from '../lib/config';
import { pickPhoto } from '../lib/native';
import { errorText, notifyUser } from '../lib/store';
import type { Booking } from '../lib/types';
import { Avatar, Button, Header, live, Loaded, Stars } from '../components/ui';

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export default function Review() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, { refetch }] = live(() => api<Booking>(`/bookings/${params.id}`));
  const [service, setService] = createSignal(5);
  const [provider, setProvider] = createSignal(5);
  const [text, setText] = createSignal('');
  const [photos, setPhotos] = createSignal<string[]>([]);
  const [busy, setBusy] = createSignal(false);

  const addPhoto = async () => {
    try {
      const blob = await pickPhoto();
      if (blob) setPhotos([...photos(), await upload(blob)]);
    } catch (e) { notifyUser(errorText(e)); }
  };
  const submit = async () => {
    const parsed = reviewSchema.safeParse({ serviceRating: service(), providerRating: provider(), text: text(), images: photos() });
    if (!parsed.success) return notifyUser(parsed.error.issues[0]!.message);
    setBusy(true);
    try {
      await api(`/bookings/${params.id}/review`, parsed.data);
      notifyUser('Thanks for your review!');
      nav('/bookings', { replace: true });
    } catch (e) { notifyUser(errorText(e)); }
    setBusy(false);
  };

  return (
    <div class="screen">
      <Header title="Rate & Review" subtitle="Tell us about your service experience" />
      <Loaded res={booking} retry={refetch}>{(b) => {
        const done = () => !!b.review;
        const s = () => b.review?.serviceRating ?? service();
        const p = () => b.review?.providerRating ?? provider();
        const shown = () => b.review?.images.map((i) => i.url) ?? photos();
        return (
          <Show when={b.status === 'COMPLETED'} fallback={<div class="card mt-40 p-50 text-center text-muted">You can review this service once it's completed.</div>}>
            <div class="card -mx-14 mt-34 flex h-176 items-center gap-23 pl-20 pr-20">
              <img src={asset(b.service?.imageUrl)} alt="" class="h-137 w-201 flex-none rounded-[18px] object-cover" />
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between gap-8"><b class="truncate text-[33px]">{b.service?.name}</b><span class="flex h-46 flex-none items-center gap-8 rounded-full border-[1.5px] border-success/50 bg-success/20 px-15 text-[21px]"><Check class="size-22" stroke-width={3} />Completed</span></div>
                <span class="block text-[25px]">{b.vehicle.make} {b.vehicle.model} ({b.vehicle.registration})</span>
                <span class="mt-10 flex items-center gap-14 text-[24px]"><CalendarDays class="size-32" />{fmtDay(b.startAt)} at {fmtTime(b.startAt)}</span>
              </div>
            </div>

            <div class="card -mx-14 mt-27 flex h-229 flex-col items-center pt-22">
              <b class="text-[33px]">How was your experience?</b>
              <div class="mt-22"><Stars value={s()} size="size-72" gap="gap-32" onPick={done() ? undefined : setService} /></div>
              <span class="mt-16 text-[29px]">{WORDS[s()]} ({s().toFixed(1)})</span>
            </div>

            <div class="card -mx-14 mt-19 h-270 px-24 pt-18">
              <b class="block px-4 text-[31px]">Write a Review</b>
              <div class="relative mt-14 h-172 rounded-[24px] border-[1.5px] border-line">
                <textarea class="size-full resize-none px-22 pt-16 text-[26px] leading-[35px]" aria-label="Review" maxlength={500} placeholder="Share what went well…" readonly={done()} value={b.review?.text ?? text()} onInput={(e) => setText(e.currentTarget.value)} />
                <span class="absolute bottom-14 right-18 text-[19px] text-muted">{(b.review?.text ?? text()).length}/500</span>
              </div>
            </div>

            <div class="card -mx-14 mt-18 h-271 px-15 pt-16">
              <b class="block text-[31px]">Add Photos <span class="text-[22px] font-normal">(Optional)</span></b>
              <div class="mt-20 flex gap-18">
                <For each={shown()}>
                  {(url) => (
                    <div class="relative h-170 w-186 flex-none">
                      <img src={asset(url)} alt="Review photo" class="size-full rounded-[20px] border border-line object-cover" />
                      <Show when={!done()}><button class="absolute right-8 top-8 grid size-40 place-items-center rounded-full border-2 border-white bg-black/60 p-0 text-white" aria-label="Remove photo" onClick={() => setPhotos(photos().filter((x) => x !== url))}><X class="size-24" /></button></Show>
                    </div>
                  )}
                </For>
                <Show when={!done() && photos().length < 3}>
                  <button class="flex h-170 w-124 flex-none flex-col items-center justify-center gap-10 rounded-[20px] border-[1.5px] border-dashed border-fg/60 bg-transparent text-[21px]" onClick={addPhoto}><Camera class="size-44" /><span>Add<br />Photo</span></button>
                </Show>
              </div>
            </div>

            <Show when={b.driver}>
              <div class="card -mx-14 mt-21 h-206 px-20 pt-16">
                <b class="block text-[31px]">Rate Your Provider</b>
                <div class="mt-14 flex h-118 items-center gap-22 rounded-[24px] border-[1.5px] border-line px-18">
                  <Avatar src={b.driver!.avatarUrl} name={b.driver!.name} class="size-105" />
                  <span class="min-w-0 flex-1"><b class="block truncate text-[31px]">{b.driver!.name}</b><span class="text-[24px] text-muted">Service Provider</span></span>
                  <Stars value={p()} size="size-37" gap="gap-2" onPick={done() ? undefined : setProvider} />
                  <span class="text-[25px]">{p().toFixed(1)}</span>
                </div>
              </div>
            </Show>
            <Show when={!done()}><Button class="-mx-13 mt-29 !h-92 !w-[calc(100%+0.26rem)] !text-[34px]" busy={busy()} onClick={submit}>Submit Review</Button></Show>
          </Show>
        );
      }}</Loaded>
    </div>
  );
}
