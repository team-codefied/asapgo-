import { A, useNavigate } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { ArrowRight, CalendarDays, CarFront as Car, Clock, Sparkles, Wrench } from 'lucide-solid';
import { londonDate } from '@asapgo/shared';
import { api } from '../lib/api';
import { asset } from '../lib/config';
import { notifyUser, resetDraft, setDraft } from '../lib/store';
import type { Offer, Service } from '../lib/types';
import { Header, live, Loaded, Sheet, TabBar, Button } from '../components/ui';

const until = (iso: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${londonDate(new Date(iso))}T12:00:00Z`));

export default function Offers() {
  const nav = useNavigate();
  const [offers, { refetch }] = live(() => api<Offer[]>('/offers'));
  const [services] = live(() => api<Service[]>('/services'));
  const [category, setCategory] = createSignal('All');
  const [slide, setSlide] = createSignal(0);
  const [details, setDetails] = createSignal<Offer | null>(null);
  const banners = () => (offers.latest ?? []).filter((o) => o.banner || o.code === 'ASAP10').sort((a, b) => b.value - a.value);
  const list = (all: Offer[]) => all.filter((o) => !o.banner && o.code !== 'ASAP10' && (category() === 'All' || o.category === category()));

  const book = (o: Offer) => {
    setDraft({ promoCode: o.code });
    if (o.serviceId && services.latest?.some((s) => s.id === o.serviceId)) {
      resetDraft({ serviceId: o.serviceId, promoCode: o.code });
      nav('/vehicles?book=1');
    } else {
      notifyUser(`${o.code} will be applied at checkout`);
      nav('/services');
    }
  };

  return (
    <div class="screen has-tabs">
      <Header title="Offers & Promotions" subtitle="Exclusive deals, discounts, and special offers for you" />
      <Loaded res={offers} retry={refetch}>{(all) => (
        <>
          <Show when={banners()[slide() % Math.max(1, banners().length)]}>
            {(o) => (
              <div class="relative -mx-15 mt-23 h-299 overflow-hidden rounded-[30px] border-[1.5px] border-line bg-[#0b0b0d] text-white">
                <img src={asset(o().imageUrl === '/img/offer-home.png' ? '/img/offer-banner.png' : o().imageUrl)} alt="" class="absolute right-0 top-0 h-full w-385 object-cover [mask-image:linear-gradient(90deg,transparent,#000_22%)]" />
                <div class="relative pl-41 pt-28">
                  <span class="btn-outline-red inline-flex h-43 items-center gap-10 rounded-full px-16 text-[20px]"><Clock class="size-22" />Limited Time Offer</span>
                  <p class="m-0 mt-10 text-[63px] font-bold leading-[70px]">{o().value}% <span class="text-primary">OFF</span></p>
                  <p class="m-0 w-420 text-[28px]">{o().banner ? `on ${o().title}` : o().description}</p>
                  <button class="btn-red mt-22 flex h-61 items-center gap-14 rounded-full px-30 text-[25px]" onClick={() => book(o())}>Book Now <ArrowRight class="size-28" /></button>
                </div>
              </div>
            )}
          </Show>
          <div class="mt-22 flex justify-center gap-18">
            <For each={banners()}>{(_, i) => <button class={`size-14 rounded-full border-0 p-0 ${i() === slide() ? 'bg-primary' : 'bg-fg/40'}`} aria-label={`Banner ${i() + 1}`} onClick={() => setSlide(i())} />}</For>
          </div>

          <div class="-mx-16 mt-20 flex gap-20 overflow-x-auto">
            <For each={[['All', 'All Offers', null], ['Car Wash', 'Car Wash', Car], ['Detailing', 'Detailing', Sparkles], ['Maintenance', 'Maintenance', Wrench]] as const}>
              {([id, label, icon]) => (
                <button class={`flex h-67 flex-none items-center gap-12 rounded-full px-26 text-[23px] ${category() === id ? 'btn-red' : 'btn-dark'}`} onClick={() => setCategory(id)}>
                  <Show when={icon}><Dynamic component={icon!} class="size-32" /></Show>{label}
                </button>
              )}
            </For>
          </div>

          <div class="-mx-15 mt-25 flex flex-col gap-15">
            <For each={list(all)} fallback={<div class="card p-40 text-center text-muted">No offers in this category right now.</div>}>
              {(o) => (
                <article class="card relative flex h-177 items-center gap-24 pl-14 pr-13" onClick={() => setDetails(o)}>
                  <img src={asset(o.imageUrl)} alt="" class="h-148 w-200 flex-none rounded-[18px] object-cover" />
                  <div class="min-w-0 flex-1 self-stretch pt-18">
                    <h2 class="m-0 text-[29px] font-bold">{o.title}</h2>
                    <p class="m-0 line-clamp-2 w-350 text-[21px] leading-[27px] text-muted">{o.description}</p>
                    <p class="absolute bottom-16 m-0 flex items-center gap-12 text-[21px]"><CalendarDays class="size-30" />Valid till {until(o.validTo)}</p>
                  </div>
                  <span class="btn-red absolute right-12 top-14 rounded-full px-17 text-[21px] font-semibold leading-[46px]">{o.value}% OFF</span>
                  <button class="btn-outline-red absolute bottom-14 right-13 h-47 w-150 rounded-full text-[21px] font-semibold" onClick={(e) => { e.stopPropagation(); book(o); }}>Book Now</button>
                </article>
              )}
            </For>
          </div>

          <A href="/referral" class="card-hot relative -mx-15 mt-30 flex h-187 items-center overflow-hidden rounded-[30px] border pr-19 text-white no-underline !bg-[linear-gradient(100deg,#2a0003,#4a0006_60%,#1d0002)]">
            <img src="/img/gift-small.png" alt="" class="ml-28 w-168 mix-blend-lighten [mask-image:radial-gradient(closest-side,#000_75%,transparent)]" />
            <span class="ml-32 flex-1">
              <b class="block text-[31px]">Refer a Friend &amp; Get</b>
              <b class="block text-[46px] leading-[52px]"><span class="text-primary">£20</span> Credit</b>
              <span class="block text-[19px]">Your friend also gets 10% OFF on their first booking!</span>
            </span>
            <span class="round-btn size-56 text-white"><ArrowRight class="size-32" /></span>
          </A>
        </>
      )}</Loaded>
      <Show when={details()}>
        {(o) => (
          <Sheet title={o().title} onClose={() => setDetails(null)}>
            <p>{o().description}</p>
            <p class="text-muted">Code <b class="text-fg">{o().code}</b> · {o().value}% off · valid until {until(o().validTo)}{o().firstBookingOnly ? ' · first booking only' : ''}{o().serviceId ? ' · selected service only' : ''}</p>
            <Button class="mt-20" onClick={() => book(o())}>Book Now</Button>
          </Sheet>
        )}
      </Show>
      <TabBar active="/offers" variant="offers" />
    </div>
  );
}
