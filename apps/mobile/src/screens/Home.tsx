import { A, useNavigate } from '@solidjs/router';
import { createSignal, For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { ArrowRight, Bell, CalendarDays, Check, ChevronDown, ChevronRight, Copy, Gift, MapPin, Plus, ShieldCheck, Tag } from 'lucide-solid';
import { api, user } from '../lib/api';
import { copyText } from '../lib/native';
import { notifyUser, resetDraft, setDraft, draft } from '../lib/store';
import type { Address, Offer, Service, Vehicle } from '../lib/types';
import { live, Logo, TabBar } from '../components/ui';
import { CarSeat, Circles4, Sparkle3, WashCar } from '../components/icons';

export default function Home() {
  const nav = useNavigate();
  const [vehicles] = live(() => api<Vehicle[]>('/vehicles'));
  const [offers] = live(() => api<Offer[]>('/offers'));
  const [services] = live(() => api<Service[]>('/services'));
  const [addresses] = live(() => api<Address[]>('/addresses'));
  const [slide, setSlide] = createSignal(0);
  const banners = () => [...(offers() ?? [])].sort((a, b) => Number(b.code === 'ASAP10') - Number(a.code === 'ASAP10')).slice(0, 3);
  const primary = () => vehicles()?.find((v) => v.isPrimary) ?? vehicles()?.[0];
  const city = () => (addresses()?.find((a) => a.id === draft.addressId) ?? addresses()?.[0])?.city ?? 'London';

  const openService = (slug: string) => {
    const s = services()?.find((x) => x.slug === slug);
    nav(s ? `/services?service=${s.id}` : '/services');
  };
  const tiles = [
    ['Exterior|Wash', WashCar, false, () => openService('basic-wash')],
    ['Interior|Cleaning', CarSeat, true, () => openService('interior-cleaning')],
    ['Full|Detailing', Sparkle3, false, () => openService('premium-detail')],
    ['Shine &|Protect', ShieldCheck, true, () => openService('shine-protect')],
  ] as const;
  const shortcuts = [
    ['My Bookings', CalendarDays, false, '/bookings'], ['Offers', Tag, false, '/offers'], ['Refer & Earn', Gift, true, '/referral'], ['More', Circles4, false, '/profile'],
  ] as const;

  return (
    <div class="screen has-tabs !px-0">
      <section class="relative h-587">
        <img src="/img/hero-home.png" alt="" class="absolute left-337 top-120 w-443 h-462 [mask-image:linear-gradient(90deg,transparent,#000_30%),linear-gradient(0deg,transparent,#000_14%)] [mask-composite:intersect]" />
        <Logo class="absolute left-36 top-17 w-186" />
        <button class="btn-dark absolute left-389 top-25 flex h-63 w-262 items-center justify-center gap-12 rounded-full text-[27px]" onClick={() => nav('/location')}>
          <MapPin class="size-32" />{city()}, UK<ChevronDown class="size-28" />
        </button>
        <button class="absolute left-706 top-34 border-0 bg-transparent p-0" aria-label="Notifications" onClick={() => nav('/notifications')}>
          <Bell class="size-44" fill="currentColor" />
          <Show when={user()?.customer?.unreadNotifications}>
            <span class="absolute -right-8 -top-10 grid size-30 place-items-center rounded-full bg-primary text-[18px] font-bold text-white">{Math.min(9, user()!.customer!.unreadNotifications)}</span>
          </Show>
        </button>
        <h1 class="absolute left-43 top-122 m-0 text-[47px] font-bold leading-[58px]">Hi {user()?.name.split(' ')[0]} <span class="text-[40px]">👋</span></h1>
        <p class="absolute left-43 top-188 m-0 text-[27px] text-muted">Keep your car looking its best</p>
        <h2 class="absolute left-43 top-250 m-0 text-[53px] font-bold leading-[62px]">Premium<br /><span class="text-primary">Car Wash</span></h2>
        <p class="absolute left-43 top-378 m-0 text-[37px] font-semibold">At Your Doorstep</p>
        <button class="btn-red absolute left-33 top-454 flex h-82 w-302 items-center justify-center gap-14 rounded-full text-[29px] font-semibold" onClick={() => { resetDraft(); nav('/services'); }}>
          Book a Service <ArrowRight class="size-32" />
        </button>
      </section>

      <div class="grid grid-cols-4 gap-x-20 pl-26 pr-22">
        <For each={tiles}>
          {([label, icon, red, go], i) => (
            <button class={`card flex h-171 flex-col items-center justify-center gap-12 text-[24px] font-medium leading-[28px] ${i() === 0 ? 'card-hot' : ''}`} onClick={go}>
              <Dynamic component={icon} class={`size-62 ${red ? 'text-primary' : ''}`} stroke-width={1.8} />
              <span>{label.split('|')[0]}<br />{label.split('|')[1]}</span>
            </button>
          )}
        </For>
      </div>
      <div class="mt-24 grid grid-cols-4 gap-x-20 pl-26 pr-22">
        <For each={shortcuts}>
          {([label, icon, red, href]) => (
            <A href={href} class="card flex h-129 flex-col items-center justify-center gap-10 text-[23px] text-fg no-underline">
              <Dynamic component={icon} class={`size-52 ${red ? 'text-primary' : ''}`} stroke-width={1.8} />
              <span>{label}</span>
            </A>
          )}
        </For>
      </div>

      <Show when={banners()[slide()]}>
        {(o) => (
          <div class="relative mx-26 mt-27 mr-22 h-254 overflow-hidden rounded-[26px] border-[1.5px] border-white/25 bg-[linear-gradient(100deg,#4a0005,#c0000c_55%,#2a0002)] text-white"
            onTouchStart={(e) => (e.currentTarget.dataset.x = String(e.touches[0]!.clientX))}
            onTouchEnd={(e) => { const d = e.changedTouches[0]!.clientX - Number(e.currentTarget.dataset.x); if (Math.abs(d) > 30) setSlide((slide() + (d < 0 ? 1 : banners().length - 1)) % banners().length); }}>
            <img src="/img/offer-home.png" alt="" class="absolute right-0 top-0 h-full w-353 [mask-image:linear-gradient(90deg,transparent,#000_25%)]" />
            <div class="relative pl-40 pt-24">
              <p class="m-0 text-[33px] font-semibold">{o().title}</p>
              <p class="m-0 -mt-4 text-[62px] font-bold leading-[68px]">{o().value}% OFF</p>
              <p class="m-0 text-[25px]">{o().description.length > 28 ? 'On selected services' : o().description}</p>
              <button class="mt-14 flex h-55 items-center gap-18 rounded-full border-0 bg-white px-20 text-[24px] font-semibold text-[#c2000b]"
                onClick={() => { void copyText(o().code); setDraft({ promoCode: o().code }); notifyUser(`${o().code} copied. It will be applied at checkout.`); }}>
                Use Code: {o().code} <Copy class="size-28" />
              </button>
            </div>
          </div>
        )}
      </Show>
      <div class="mt-12 flex justify-center gap-6">
        <For each={banners()}>{(_, i) => <button class={`h-8 rounded-full border-0 p-0 ${i() === slide() ? 'w-30 bg-primary' : 'w-24 bg-line'}`} aria-label={`Offer ${i() + 1}`} onClick={() => setSlide(i())} />}</For>
      </div>

      <div class="mt-25 flex items-center justify-between px-33">
        <h3 class="m-0 text-[34px] font-bold">Your Vehicles</h3>
        <A href="/vehicles?add=1" class="flex items-center gap-12 text-[25px] text-primary no-underline"><Plus class="size-32" />Add Vehicle</A>
      </div>
      <Show when={primary()} fallback={<A href="/vehicles?add=1" class="card mx-26 mt-16 block p-36 text-center text-muted no-underline">Add your first vehicle</A>}>
        {(v) => (
          <A href="/vehicles" class="card mx-26 mr-22 mt-16 flex h-121 items-center gap-30 pl-20 pr-32 text-fg no-underline">
            <img src={`/img/car-${v().color}.png`} alt="" class="w-150 mix-blend-lighten [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent),linear-gradient(0deg,transparent,#000_10%,#000_90%,transparent)] [mask-composite:intersect]" />
            <span class="flex-1"><b class="block text-[29px]">{v().make} {v().model}</b><span class="text-[27px] text-muted">{v().registration}</span></span>
            <span class="flex h-48 items-center gap-10 rounded-full bg-success/20 px-18 text-[22px] text-success"><span class="grid size-24 place-items-center rounded-full bg-white text-[#0a5c20]"><Check class="size-18" stroke-width={4} /></span>Active</span>
            <ChevronRight class="size-36" />
          </A>
        )}
      </Show>
      <TabBar active="/home" />
    </div>
  );
}
