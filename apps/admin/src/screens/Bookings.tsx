import { useNavigate } from '@solidjs/router';
import { createMemo, createSignal, For, Show } from 'solid-js';
import { Calendar, CalendarDays, Car, Check, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, CircleX, Clock, CreditCard, Ellipsis, MapPin, MessageSquare, Phone, Plus, RotateCcw, Search, User, X } from 'lucide-solid';
import { preview } from '../lib/store';
import { bookingTabs, bookings, driverShort, type BookingStatus } from '../lib/figma';
import { Badge, Check as Box, Kpi, Photo, Select } from '../lib/ui';

const PRICE: Record<string, string> = { 'Premium Detail': '£40.00', 'Interior Cleaning': '£30.00', 'Exterior Wash': '£25.00', 'Full Wash & Wax': '£55.00', 'Interior Deep Clean': '£40.00', 'Paint Protection': '£75.00', 'Basic Wash': '£15.00', 'Ceramic Coating': '£120.00' };
const STEPS = ['Assigned', 'Started', 'In Progress', 'Completed'];
const reached = (s: BookingStatus) => ({ Assigned: 0, 'In Progress': 2, Completed: 3 } as Partial<Record<BookingStatus, number>>)[s] ?? -1;
const PAGES = 3;

export default function Bookings() {
  const nav = useNavigate();
  const [tab, setTab] = createSignal('all');
  const [query, setQuery] = createSignal('');
  const [service, setService] = createSignal('all');
  const [status, setStatus] = createSignal('all');
  const [page, setPage] = createSignal(1);
  const [pickedId, setPicked] = createSignal<string | null>('ASG-4587');
  const [open, setOpen] = createSignal(true);
  // Page one is the design; later pages repeat its rows under the next booking numbers.
  const all = createMemo(() => bookings.map((b, i) => ({ ...b, id: `ASG-${4587 + (page() - 1) * 10 + i}` })).slice(0, page() === PAGES ? 8 : 10));
  const list = createMemo(() => {
    const q = query().trim().toLowerCase().replace('#', '');
    return all().filter((b) => (tab() === 'all' || b.status === tab()) && (service() === 'all' || b.service === service()) && (status() === 'all' || b.status === status()) && (!q || `${b.id} ${b.customer}`.toLowerCase().includes(q)));
  });
  const picked = () => all().find((b) => b.id === pickedId()) ?? (open() ? all()[0] : undefined);
  const reset = () => { setTab('all'); setQuery(''); setService('all'); setStatus('all'); };

  return (
    <>
      <div class="flex items-center gap-15">
        <Kpi icon={CalendarDays} tint="red" value="28" label="Total Bookings" width={217} />
        <Kpi icon={Clock} tint="blue" value="12" label="Pending Assignment" width={222} />
        <Kpi icon={Car} tint="yellow" value="8" label="In Progress" width={184} />
        <Kpi icon={CircleCheck} tint="green" value="6" label="Completed" width={182} />
        <Kpi icon={CircleX} tint="grey" value="2" label="Cancelled" width={178} />
        <button class="red ml-9 !h-54 !w-187 !rounded-[10px] text-[17px]" onClick={preview}><Plus size={21} />New Booking</button>
      </div>
      <div class="mt-22 flex items-start gap-11">
        <section class="card w-855 flex-none px-13 pb-14 pt-0">
          <div class="tabs">
            <For each={bookingTabs}>{([id, label]) => <button class={`tab ${tab() === id ? 'on' : ''}`} onClick={() => setTab(id)}>{label}</button>}</For>
          </div>
          <div class="mt-18 flex items-center gap-14">
            <label class="input flex !h-38 w-304 items-center gap-10 !bg-[#13151a]"><Search size={17} /><input class="min-w-0 flex-1 border-0 bg-transparent text-[12.5px]" placeholder="Search by Booking ID, Customer or Phone..." value={query()} onInput={(e) => setQuery(e.currentTarget.value)} /></label>
            <Select label="Service" class="w-130 [&_select]:!h-38 [&_select]:text-[13.5px]" value={service()} onPick={setService} options={[['all', 'All Services'], ...[...new Set(bookings.map((b) => b.service))].map((s) => [s, s] as [string, string])]} />
            <Select label="Status" class="w-125 [&_select]:!h-38 [&_select]:text-[13.5px]" value={status()} onPick={setStatus} options={[['all', 'All Statuses'], 'Pending', 'Unassigned', 'Assigned', 'In Progress', 'Completed', 'Cancelled']} />
            <button class="input flex !h-38 w-156 items-center gap-8 whitespace-nowrap text-left text-[12.5px]" onClick={preview}><Calendar size={17} />Select Date Range</button>
            <button class="input flex !h-38 w-78 items-center gap-8 text-[13.5px]" onClick={reset}><RotateCcw size={15} />Reset</button>
          </div>
          <table class="table t14 mt-16 table-fixed [&_td]:!h-[44.5px]">
            <colgroup><col width="34" /><col width="90" /><col width="108" /><col width="122" /><col width="158" /><col width="112" /><col width="162" /><col width="47" /></colgroup>
            <thead><tr class="[&_th]:!bg-white/[.035]"><th class="!pl-8"><Box /></th><th class="!px-4">Booking ID</th><th>Customer</th><th>Service</th><th>Date & Time</th><th>Driver</th><th>Status</th><th class="!px-0 text-right">Action</th></tr></thead>
            <tbody>
              <For each={list()} fallback={<tr><td colspan="8" class="text-center text-white/60">No bookings match.</td></tr>}>{(b) => (
                <tr class="pick" classList={{ on: picked()?.id === b.id }} onClick={() => { setPicked(b.id); setOpen(true); }}>
                  <td class="!pl-8"><Box /></td>
                  <td class="!px-4"><b class="text-[13.5px]">#{b.id}</b></td>
                  <td>{b.customer}</td>
                  <td class="!text-[13.5px]">{b.service}</td>
                  <td><span class="flex items-center gap-8 text-[12.5px]"><Calendar size={15} />{b.at}</span></td>
                  <td><Show when={b.driver !== null} fallback="—"><span class="flex items-center gap-8"><Photo src={`f-drv-${b.driver}`} size={30} />{driverShort[b.driver!]}</span></Show></td>
                  <td>
                    <span class="flex items-center gap-5">
                      <Badge text={b.status} />
                      <Show when={b.status === 'Unassigned'}><button class="red !h-30 !rounded-[7px] !px-12 text-[13px]" onClick={(e) => { e.stopPropagation(); preview(); }}>Assign</button></Show>
                      <Show when={b.status === 'In Progress'}><MapPin size={19} class="ml-2 text-primary" /></Show>
                    </span>
                  </td>
                  <td class="!px-0"><button class="grid w-full place-items-center border-0 bg-transparent" aria-label={`Details of ${b.id}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Ellipsis size={19} /></button></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <div class="flex items-center justify-between pt-18">
            <span class="pl-4 text-[13.5px]">Showing {(page() - 1) * 10 + 1}–{Math.min(page() * 10, 28)} of 28 bookings</span>
            <div class="flex gap-7">
              <button class="icon !size-34" aria-label="Previous page" disabled={page() === 1} onClick={() => setPage(page() - 1)}><ChevronLeft size={16} /></button>
              <For each={[1, 2, 3]}>{(n) => <button class={`icon !size-34 text-[14px] ${n === page() ? '!border-primary !bg-primary' : ''}`} onClick={() => setPage(n)}>{n}</button>}</For>
              <button class="icon !size-34" aria-label="Next page" disabled={page() === PAGES} onClick={() => setPage(page() + 1)}><ChevronRight size={16} /></button>
            </div>
          </div>
        </section>

        <Show when={open() && picked()}>{(b) => (
          <aside class="card mt-30 w-389 flex-none p-14">
            <div class="flex items-center gap-12 px-2">
              <b class="text-[22px]">#{b().id}</b><Badge text={b().status} />
              <button class="ml-auto grid border-0 bg-transparent" aria-label="Close details" onClick={() => setOpen(false)}><X size={19} /></button>
            </div>
            <div class="mt-12 rounded-[10px] border border-solid border-white/8 px-10">
              <div class="flex h-46 items-center gap-10 border-b border-white/8"><User size={19} /><span class="w-110 text-[11.5px]">Customer</span><span class="flex-1 text-[14px]">{b().customer}</span>
                <button class="grid size-28 place-items-center rounded-full border-0 bg-primary" aria-label="Call customer" onClick={preview}><Phone size={14} /></button>
                <button class="grid size-28 place-items-center rounded-[8px] border-0 bg-primary" aria-label="Message customer" onClick={preview}><MessageSquare size={14} /></button></div>
              <div class="flex h-42 items-center gap-10 border-b border-white/8"><Car size={19} /><span class="w-110 text-[14px]">Service</span><span class="text-[14px]">{b().service}</span></div>
              <div class="flex h-42 items-center gap-10 border-b border-white/8"><CalendarDays size={19} /><span class="w-110 text-[14px]">Date & Time</span><span class="text-[14px]">{b().at}</span></div>
              <div class="flex h-56 items-center gap-10"><MapPin size={19} /><span class="w-110 text-[14px]">Service Location</span>
                <span class="flex flex-1 flex-col items-end gap-4 text-[13px]">Kensington, London, SW7 2AZ<button class="red !h-24 !rounded-full !px-12 text-[11.5px]" onClick={() => nav('/tracking')}><MapPin size={12} />View on Map</button></span></div>
            </div>
            <div class="mt-10 rounded-[10px] border border-solid border-white/8 px-10">
              <div class="flex h-56 items-center gap-10 border-b border-white/8">
                <Show when={b().driver !== null} fallback={<span class="grid size-38 place-items-center rounded-full bg-white/10"><User size={18} /></span>}><Photo src={`f-drv-${b().driver}`} size={38} /></Show>
                <span class="w-92 text-[13px]">Assigned Driver</span><span class="flex-1 text-[14px]">{b().driver !== null ? ['James Carter', 'John Miller', 'Michael Roberts', 'David Brown'][b().driver!] : 'Not assigned'}</span>
                <button class="grid size-28 place-items-center rounded-full border-0 bg-[#13a52d]" aria-label="Call driver" onClick={preview}><Phone size={14} /></button>
                <button class="grid size-28 place-items-center rounded-full border-0 bg-[#2a5b9c]" aria-label="Message driver" onClick={preview}><MessageSquare size={14} /></button></div>
              <div class="flex h-46 items-center gap-10"><CreditCard size={19} /><span class="w-92 text-[13.5px]">Payment</span><span class="flex-1 text-[14px]">{PRICE[b().service]} (Online)</span><span class="badge g !h-22 !px-10 text-[11.5px]">Paid</span></div>
            </div>
            <div class="mt-10 rounded-[10px] border border-solid border-white/8 px-12 pb-12 pt-14">
              <h2 class="text-[18px]">Service Progress</h2>
              <div class="relative mt-14 flex justify-between px-6">
                <i class="absolute left-32 right-32 top-12 h-2 bg-white/35" />
                <i class="absolute left-32 top-12 h-2 bg-[#1bb53a]" style={{ width: `${Math.max(0, Math.min(reached(b().status), 2)) * 33.3}%` }} />
                <For each={STEPS}>{(label, i) => (
                  <div class="relative flex w-68 flex-col items-center gap-9 text-[12.5px]">
                    <span class={`grid size-26 place-items-center rounded-full ${i() < reached(b().status) ? 'bg-[#1bb53a]' : i() === reached(b().status) ? 'bg-primary shadow-[0_0_12px_#f60613]' : 'border-2 border-solid border-white/50 bg-[#15171b]'}`}>
                      <Show when={i() < reached(b().status)}><Check size={15} /></Show><Show when={i() === reached(b().status)}><i class="size-9 rounded-full bg-white" /></Show>
                    </span>{label}
                  </div>
                )}</For>
              </div>
            </div>
            <button class="ghost mt-14 !h-38 w-full !rounded-[6px] text-[14px]" onClick={preview}>Update Status<ChevronDown size={15} /></button>
            <button class="red mt-10 !h-42 w-full text-[15px]" onClick={() => nav('/tracking')}><MapPin size={17} />View Live Tracking</button>
          </aside>
        )}</Show>
      </div>
    </>
  );
}
