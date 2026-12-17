import { useNavigate, useParams } from '@solidjs/router';
import { For } from 'solid-js';
import { ArrowRight, CalendarDays, CalendarPlus, CarFront as Car, Check, ChevronRight, Clock, CreditCard, MapPin, MessageCircleMore } from 'lucide-solid';
import { fmtDay, fmtTime, money } from '@asapgo/shared';
import { api } from '../lib/api';
import { addToCalendar } from '../lib/native';
import { errorText, notifyUser } from '../lib/store';
import type { Booking } from '../lib/types';
import { ServiceCard } from '../components/Booking';
import { Button, live, Loaded, Logo, Streaks } from '../components/ui';

export default function Confirmed() {
  const params = useParams<{ id: string }>();
  const nav = useNavigate();
  const [booking, { refetch }] = live(() => api<Booking>(`/bookings/${params.id}`), ['booking']);

  return (
    <div class="screen relative !pb-0">
      <Streaks />
      <div class="flex justify-center pt-14"><Logo class="w-164" /></div>
      <div class="mx-auto mt-30 grid size-162 place-items-center rounded-full bg-primary/20 shadow-[0_0_60px_rgb(246_6_19/.6)]">
        <div class="grid size-136 place-items-center rounded-full border-[5px] border-white bg-primary text-white"><Check class="size-84" stroke-width={3} /></div>
      </div>
      <h1 class="m-0 mt-18 text-center text-[52px] font-bold">Booking Confirmed!</h1>
      <p class="m-0 text-center text-[26px] text-muted">Your car wash has been successfully scheduled.</p>

      <Loaded res={booking} retry={refetch}>{(b) => {
        const rows = [
          [CalendarDays, 'Booking Date', fmtDay(b.startAt)], [Clock, 'Service Time', fmtTime(b.startAt)],
          [Car, 'Vehicle', `${b.vehicle.make} ${b.vehicle.model} (${b.vehicle.registration})`],
        ] as const;
        return (
          <>
            <ServiceCard class="-mx-3 mt-33" image={b.service?.imageUrl} name={b.service?.name} description={b.service?.description} minutes={b.durationMin} price={money(b.totalPence)} />
            <div class="card -mx-3 mt-25 px-36 py-8">
              <For each={rows}>
                {([Icon, label, value]) => (
                  <div class="flex h-62 items-center">
                    <Icon class="mr-32 size-40 flex-none" />
                    <div class="flex h-full flex-1 items-center justify-between border-b border-line text-[25px]"><b>{label}</b><span>{value}</span></div>
                  </div>
                )}
              </For>
              <div class="flex h-90 items-center">
                <MapPin class="mr-32 size-40 flex-none" />
                <div class="flex h-full flex-1 items-center justify-between border-b border-line text-[25px]"><b>Service Location</b><span class="text-right">{b.address.line1},<br />{b.address.city}, UK, {b.address.postcode}</span></div>
              </div>
              <div class="flex h-70 items-center">
                <CreditCard class="mr-32 size-40 flex-none" />
                <b class="flex-1 text-[25px]">Payment</b>
                <b class="text-[25px] text-success">Paid – {money(b.totalPence)}</b>
                <span class="ml-18 grid size-38 place-items-center rounded-full bg-[#0ca30c] text-white"><Check class="size-24" stroke-width={4} /></span>
              </div>
            </div>

            <button class="btn-outline-red -mx-3 mt-4 flex h-115 w-[calc(100%+0.06rem)] items-center gap-44 rounded-[26px] pl-52 pr-30 text-left"
              onClick={() => addToCalendar({ id: b.id, title: `ASAP GO: ${b.service?.name}`, start: new Date(b.startAt), minutes: b.durationMin, location: `${b.address.line1}, ${b.address.postcode}` }).catch((e) => notifyUser(errorText(e)))}>
              <CalendarPlus class="size-58 flex-none text-primary" />
              <span class="flex-1"><b class="block text-[30px]">Add to Calendar</b><span class="text-[24px]">Never miss your booking</span></span>
              <ChevronRight class="size-40" />
            </button>
            <Button class="-mx-3 mt-32 !h-87 !w-[calc(100%+0.06rem)]" onClick={() => nav(`/tracking/${b.id}`)}><MapPin class="size-42" />Track Booking <ArrowRight class="size-40" /></Button>
            <Button kind="dark" class="-mx-3 mt-21 !h-82 !w-[calc(100%+0.06rem)] !text-[27px]" onClick={() => nav(`/profile/support?booking=${b.id}`)}><MessageCircleMore class="size-44" />Need Help? Contact Support <ArrowRight class="size-38" /></Button>
          </>
        );
      }}</Loaded>
      <button class="block w-[calc(100%+0.48rem)] -mx-24 border-0 bg-transparent p-0" aria-label="Back to home" onClick={() => nav('/home', { replace: true })}>
        <img src="/img/confirmed-car.png" alt="" class="mt-7 w-full [mask-image:linear-gradient(0deg,#000_80%,transparent)]" />
      </button>
    </div>
  );
}
