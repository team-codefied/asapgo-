import { createMemo, createSignal, For, Show } from 'solid-js';
import { ArrowRight, Calendar, CalendarDays, Car, ChevronDown, ChevronLeft, ChevronRight, CircleCheck, Clock, Coffee, Coins, Download, Ellipsis, Mail, MapPin, MessageSquare, Phone, Plus, Search, SquarePen, Star, User, UserCheck, UserPlus, Users, UserX } from 'lucide-solid';
import { exportCsv, preview } from '../lib/store';
import { bookings, customers, drivers, recentBookings } from '../lib/figma';
import { Check as Box, Kpi, Photo, Select } from '../lib/ui';

const PRICE: Record<string, string> = { 'Premium Detail': '£40.00', 'Interior Cleaning': '£30.00', 'Exterior Wash': '£25.00', 'Full Wash & Wax': '£55.00', 'Interior Deep Clean': '£40.00', 'Paint Protection': '£75.00', 'Basic Wash': '£15.00', 'Ceramic Coating': '£120.00' };

const SearchField = (p: { value: string; onInput: (v: string) => void; placeholder: string; class?: string }) => (
  <label class={`input flex !h-44 items-center gap-12 !bg-[#13151a] ${p.class ?? ''}`}><Search size={19} /><input class="min-w-0 flex-1 border-0 bg-transparent text-[14px]" placeholder={p.placeholder} value={p.value} onInput={(e) => p.onInput(e.currentTarget.value)} /></label>
);
const ExportButton = (p: { onClick: () => void; class?: string }) => <button class={`input flex !h-44 items-center justify-center gap-10 text-[14.5px] ${p.class ?? ''}`} onClick={p.onClick}><Download size={18} />Export</button>;
const Pager = (p: { pages: (number | string)[]; from: number; to: number; of: number; noun: string }) => (
  <div class="flex items-center justify-between pt-22">
    <span class="pl-4 text-[15px]">Showing {p.from}–{p.to} of {p.of} {p.noun}</span>
    <div class="flex gap-9">
      <button class="icon !size-38" aria-label="Previous page" onClick={preview}><ChevronLeft size={17} /></button>
      <For each={p.pages}>{(n, i) => <button class={`icon !size-38 text-[15px] ${i() === 0 ? '!border-primary !bg-primary' : ''}`} onClick={i() === 0 ? undefined : preview}>{n}</button>}</For>
      <button class="icon !size-38" aria-label="Next page" onClick={preview}><ChevronRight size={17} /></button>
    </div>
  </div>
);
const InfoRow = (p: { icon: any; text: string; tight?: boolean }) => <div class={`flex items-center text-[14px] ${p.tight ? 'gap-12' : 'gap-14 text-[14.5px]'}`}><p.icon size={p.tight ? 17 : 19} class="flex-none" /><span class="truncate">{p.text}</span></div>;

/* ------------------------------------------------------------------ customers */

export function Customers() {
  const [tab, setTab] = createSignal('all');
  const [query, setQuery] = createSignal('');
  const [kind, setKind] = createSignal('all');
  const [picked, setPicked] = createSignal(0);
  const list = createMemo(() => {
    const q = query().trim().toLowerCase();
    return customers.map((c, i) => ({ ...c, i })).filter((c) => {
      const t = tab() === 'all' ? kind() : tab();
      return (t === 'all' || (t === 'active') === c.active) && (!q || `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(q));
    });
  });
  const c = () => customers[picked()]!;
  const recent = () => (picked() === 0 ? recentBookings : bookings.filter((b) => b.customer === c().name).map((b) => ({ id: b.id, status: b.status === 'In Progress' ? 'In Progress' : 'Completed', service: b.service, at: b.at, price: PRICE[b.service]! })));
  const csv = () => exportCsv('asapgo-customers', [['Name', 'Phone', 'Email', 'Bookings', 'Spend (GBP)', 'Status'], ...list().map((x) => [x.name, x.phone, x.email, x.bookings, x.spend, x.active ? 'Active' : 'Inactive'])]);

  return (
    <>
      <div class="flex items-center gap-18">
        <Kpi icon={Users} tint="red" value="458" label="Total Customers" width={261} class="!h-96" />
        <Kpi icon={UserPlus} tint="green" value="32" label="New This Month" width={287} class="!h-96" />
        <Kpi icon={CalendarDays} tint="blue" value="286" label="Total Bookings" width={289} class="!h-96" />
        <Kpi icon={Coins} tint="yellow" value="£8,460.00" label="Total Spend" width={357} class="!h-96" />
      </div>
      <div class="mt-19 flex items-start gap-20">
        <section class="card w-871 flex-none px-14 pb-18 pt-0">
          <div class="flex items-center justify-between border-b border-white/8">
            <div class="flex">
              <For each={[['all', 'All Customers (458)'], ['active', 'Active (420)'], ['inactive', 'Inactive (38)']]}>{([id, label]) => <button class={`tab !h-62 !px-26 !text-[17.5px] ${tab() === id ? 'on' : ''}`} onClick={() => setTab(id!)}>{label}</button>}</For>
            </div>
            <button class="red !h-40 !w-153 !rounded-[7px] !px-0 whitespace-nowrap text-[16px]" onClick={preview}><Plus size={19} />Add Customer</button>
          </div>
          <div class="mt-18 flex items-center gap-17">
            <SearchField class="w-428" value={query()} onInput={setQuery} placeholder="Search by name, email or phone..." />
            <Select label="Customers" class="w-245 [&_select]:!h-44 [&_select]:text-[15px]" value={kind()} onPick={(v) => { setKind(v); setTab('all'); }} options={[['all', 'All Customers'], ['active', 'Active'], ['inactive', 'Inactive']]} />
            <ExportButton class="w-131" onClick={csv} />
          </div>
          <table class="table t14 mt-22 table-fixed [&_td]:!h-[55px] [&_th]:!text-[15px]">
            <colgroup><col width="40" /><col width="188" /><col width="204" /><col width="122" /><col width="112" /><col width="96" /><col width="64" /></colgroup>
            <thead><tr class="[&_th]:!bg-white/[.035]"><th class="!pl-10"><Box /></th><th>Customer</th><th>Contact</th><th class="text-center">Total Bookings</th><th class="text-center">Total Spend</th><th class="text-center">Status</th><th class="!px-0 text-center">Actions</th></tr></thead>
            <tbody>
              <For each={list()} fallback={<tr><td colspan="7" class="text-center text-white/60">No customers match.</td></tr>}>{(r) => (
                <tr class="pick" classList={{ on: picked() === r.i }} onClick={() => setPicked(r.i)}>
                  <td class="!pl-10"><Box /></td>
                  <td><span class="flex items-center gap-14"><Photo src={`f-cus-${r.i}`} size={42} /><b class="text-[15px]">{r.name}</b></span></td>
                  <td><span class="flex flex-col gap-1 text-[14px] leading-[18px]"><span class="flex items-center gap-10"><Phone size={15} />{r.phone}</span><span class="flex items-center gap-10"><Mail size={15} />{r.email}</span></span></td>
                  <td class="!text-center text-[15px]">{r.bookings}</td>
                  <td class="!text-center text-[15px]">£{r.spend.toFixed(2)}</td>
                  <td class="!text-center"><span class={`badge ${r.active ? '!bg-[#1f8a2c]' : 's'} !h-30 !w-74`}>{r.active ? 'Active' : 'Inactive'}</span></td>
                  <td class="!px-0 text-center"><button class="border-0 bg-transparent" aria-label={`More for ${r.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Ellipsis size={20} /></button></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <Pager pages={[1, 2, 3, '…', 58]} from={1} to={8} of={458} noun="customers" />
        </section>

        <div class="flex w-357 flex-none flex-col gap-8">
          <section class="card p-14">
            <div class="flex gap-14">
              <Photo src="f-cus-big" size={80} />
              <div class="min-w-0 flex-1 pt-2">
                <div class="flex items-start"><b class="flex-1 text-[22px] leading-[26px]">{c().name}</b><button class="border-0 bg-transparent" aria-label="More" onClick={preview}><Ellipsis size={20} /></button></div>
                <div class="text-[13.5px]">Customer ID: CUS-{1024 + picked()}</div>
                <span class={`badge mt-6 !h-26 !gap-6 ${c().active ? '!bg-[#1f8a2c]' : 's'}`}><i class="size-6 rounded-full bg-white" />{c().active ? 'Active' : 'Inactive'}</span>
              </div>
            </div>
            <div class="mt-14 flex gap-8 border-b border-white/8 pb-14">
              <button class="ghost !h-34 flex-1 !rounded-[6px] text-[15px]" onClick={preview}><Phone size={16} class="text-primary" />Call</button>
              <button class="ghost !h-34 flex-1 !rounded-[6px] text-[15px]" onClick={preview}><Mail size={16} class="text-primary" />Email</button>
              <button class="ghost !h-34 flex-1 !rounded-[6px] text-[15px]" onClick={preview}><MessageSquare size={16} class="text-primary" />Message</button>
            </div>
            <h2 class="mt-14 text-[18px]">Customer Information</h2>
            <div class="mt-12 flex flex-col gap-14"><InfoRow icon={User} text={c().name} /><InfoRow icon={Phone} text={c().phone} /><InfoRow icon={Mail} text={c().email} /><InfoRow icon={MapPin} text="Kensington, London, SW7 2AZ" /></div>
            <h2 class="mt-20 text-[18px]">Activity Summary</h2>
            <div class="mt-12 flex gap-8">
              <span class="flex h-56 flex-1 items-center gap-7 whitespace-nowrap rounded-[8px] bg-white/[.05] px-10"><CalendarDays size={21} class="text-primary" /><span class="leading-[17px]"><b class="block text-[18px]">{c().bookings}</b><span class="text-[11.5px]">Bookings</span></span></span>
              <span class="flex h-56 flex-[1.25] items-center gap-7 whitespace-nowrap rounded-[8px] bg-white/[.05] px-10"><Coins size={21} class="text-[#f5b50a]" /><span class="leading-[17px]"><b class="block text-[18px]">£{c().spend.toFixed(2)}</b><span class="text-[11.5px]">Total Spend</span></span></span>
              <span class="flex h-56 flex-1 items-center gap-7 whitespace-nowrap rounded-[8px] bg-white/[.05] px-10"><Star size={21} class="fill-[#f5b50a] text-[#f5b50a]" /><span class="leading-[17px]"><b class="block text-[18px]">4.9</b><span class="text-[11.5px]">Avg. Rating</span></span></span>
            </div>
          </section>
          <section class="card px-14 pb-10 pt-14">
            <div class="flex items-center justify-between"><h2 class="text-[18px]">Recent Bookings</h2><button class="flex items-center gap-6 border-0 bg-transparent text-[14px] text-primary" onClick={preview}>View All<ArrowRight size={16} /></button></div>
            <For each={recent()}>{(b) => (
              <div class="mt-8 flex items-center gap-12 border-t border-white/8 py-10">
                <span class="w-96"><b class="block text-[13px] leading-[16px]">#{b.id}</b><span class={`badge mt-6 !h-22 !px-10 text-[11px] ${b.status === 'Completed' ? 'g' : 'b'}`}>{b.status}</span></span>
                <span class="flex-1 text-[14px] leading-[18px]">{b.service}<span class="block text-[13px]">{b.at}</span></span>
                <b class="self-start text-[14px]">{b.price}</b>
              </div>
            )}</For>
          </section>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------- drivers */

const STATE: Record<string, string> = { 'On Job': '!bg-[#12a826]', Online: '!bg-[#12a826]', 'On Break': '!bg-[#0c5db4]', Offline: '!bg-[#6a717a]' };

export function Drivers() {
  const [tab, setTab] = createSignal('all');
  const [query, setQuery] = createSignal('');
  const [state, setState] = createSignal('all');
  const [picked, setPicked] = createSignal(0);
  const list = createMemo(() => {
    const q = query().trim().toLowerCase();
    return drivers.map((d, i) => ({ ...d, i })).filter((d) => (tab() === 'all' || d.status === tab()) && (state() === 'all' || d.status === state()) && (!q || `${d.name} ${d.phone} ${d.id}`.toLowerCase().includes(q)));
  });
  const d = () => drivers[picked()]!;
  const csv = () => exportCsv('asapgo-drivers', [['ID', 'Name', 'Phone', 'Vehicle', 'Status', 'Active job'], ...list().map((x) => [x.id, x.name, x.phone, x.plate, x.status, x.job ?? ''])]);

  return (
    <>
      <div class="flex items-center gap-15">
        <Kpi icon={Users} tint="red" value="36" label="Total Drivers" width={201} class="!h-86" />
        <Kpi icon={UserCheck} tint="green" value="28" label="Active Drivers" width={187} class="!h-86" />
        <Kpi icon={Car} tint="blue" value="6" label="On Job" width={151} class="!h-86" />
        <Kpi icon={Clock} tint="yellow" value="2" label="On Break" width={146} class="!h-86" />
        <Kpi icon={UserX} tint="grey" value="0" label="Inactive" width={131} class="!h-86" />
      </div>
      <div class="mt-20 flex items-start gap-18">
        <section class="card w-878 flex-none px-14 pb-18 pt-0">
          <div class="flex items-center justify-between border-b border-white/8">
            <div class="flex">
              <For each={[['all', 'All Drivers (36)'], ['Online', 'Online (28)'], ['On Job', 'On Job (6)'], ['Offline', 'Offline (2)']]}>{([id, label]) => <button class={`tab !h-60 !px-26 !text-[17.5px] ${tab() === id ? 'on' : ''}`} onClick={() => setTab(id!)}>{label}</button>}</For>
            </div>
            <button class="red !h-40 !w-137 !rounded-[7px] !px-0 whitespace-nowrap text-[16px]" onClick={preview}><Plus size={19} />Add Driver</button>
          </div>
          <div class="mt-18 flex items-center gap-15">
            <SearchField class="w-348" value={query()} onInput={setQuery} placeholder="Search driver by name, phone or ID..." />
            <Select label="Status" class="w-166 [&_select]:!h-44 [&_select]:text-[15px]" value={state()} onPick={(v) => { setState(v); setTab('all'); }} options={[['all', 'All Status'], 'On Job', 'Online', 'On Break', 'Offline']} />
            <Select label="Area" class="w-176 [&_select]:!h-44 [&_select]:text-[15px]" value="all" onPick={preview} options={[['all', 'All Areas'], 'London', 'Manchester', 'Birmingham', 'Leeds']} />
            <ExportButton class="w-110" onClick={csv} />
          </div>
          <table class="table t14 mt-16 table-fixed [&_td]:!h-[57px] [&_th]:!text-[15px]">
            <colgroup><col width="40" /><col width="180" /><col width="146" /><col width="146" /><col width="130" /><col width="100" /><col width="104" /></colgroup>
            <thead><tr class="[&_th]:!bg-white/[.035]"><th class="!pl-10"><Box /></th><th>Driver</th><th>Contact</th><th>Vehicle</th><th class="text-center">Current Status</th><th class="whitespace-nowrap text-center">Active Job</th><th class="text-center">Actions</th></tr></thead>
            <tbody>
              <For each={list()} fallback={<tr><td colspan="7" class="text-center text-white/60">No drivers match.</td></tr>}>{(r) => (
                <tr class="pick" classList={{ on: picked() === r.i }} onClick={() => setPicked(r.i)}>
                  <td class="!pl-10"><Box /></td>
                  <td><span class="flex items-center gap-13"><Photo src={`f-drv-${r.i}`} size={44} dot /><span class="leading-[19px]"><b class="block text-[15px]">{r.name}</b><span class="text-[14px] text-white/75">{r.id}</span></span></span></td>
                  <td><span class="flex items-center gap-10 text-[13.5px]"><Phone size={15} class="flex-none" />{r.phone}</span></td>
                  <td><span class="flex items-center gap-8"><img src={`/img/f-veh-${r.i}.webp`} alt="" width="66" height="35" class="h-35 w-66 flex-none" /><span class="text-[13px] leading-[19px]">{r.vehicle[0]}<br />{r.vehicle[1]}</span></span></td>
                  <td class="!text-center"><span class={`badge !h-28 !min-w-86 !gap-6 ${STATE[r.status]}`}><Show when={r.status === 'On Break'}><Coffee size={14} /></Show>{r.status}</span></td>
                  <td class="!text-center text-[13.5px]">{r.job ?? '—'}</td>
                  <td class="!px-0"><span class="flex items-center justify-center gap-18"><button class="border-0 bg-transparent" aria-label={`Edit ${r.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><SquarePen size={19} /></button><button class="border-0 bg-transparent" aria-label={`More for ${r.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Ellipsis size={20} /></button></span></td>
                </tr>
              )}</For>
            </tbody>
          </table>
          <Pager pages={[1, 2, 3, 4, 5]} from={1} to={8} of={36} noun="drivers" />
        </section>

        <div class="flex w-354 flex-none flex-col gap-8">
          <section class="card p-12">
            <div class="flex gap-14">
              <Photo src="f-drv-big" size={74} dot class="" />
              <div class="min-w-0 flex-1">
                <div class="flex items-start"><b class="flex-1 text-[19px] leading-[24px]">{d().name}</b><button class="border-0 bg-transparent" aria-label="More" onClick={preview}><Ellipsis size={20} /></button></div>
                <div class="text-[14px] text-white/80">{d().id}</div>
                <span class={`badge mt-6 !h-26 !gap-6 ${STATE[d().status]}`}>{d().status}</span>
              </div>
            </div>
            <div class="mt-10 flex gap-8 border-b border-white/8 pb-10">
              <button class="ghost !h-34 flex-1 !rounded-[6px] !px-8 text-[14px]" onClick={preview}><Phone size={15} />Call</button>
              <button class="ghost !h-34 flex-[1.3] !rounded-[6px] !px-8 text-[14px]" onClick={preview}><MessageSquare size={15} />Message</button>
              <button class="red !h-34 flex-[1.3] !rounded-[6px] !px-8 text-[14px]" onClick={preview}><MapPin size={15} />Live Track</button>
            </div>
            <h2 class="mt-10 text-[17px]">Driver Information</h2>
            <div class="mt-8 flex flex-col gap-8"><InfoRow tight icon={Phone} text={d().phone} /><InfoRow tight icon={Mail} text={d().email} /><InfoRow tight icon={MapPin} text="London, UK" /><InfoRow tight icon={Car} text={d().plate} /></div>
          </section>
          <section class="card p-12">
            <div class="flex items-center justify-between"><h2 class="text-[17px]">Current Job</h2><b class="text-[14px] text-primary">{d().job ?? ''}</b></div>
            <Show when={d().job} fallback={<p class="mb-4 mt-12 text-[14px] text-white/75">No job right now.</p>}>
              <div class="mt-8 flex items-center gap-10">
                <img src="/img/f-drv-job.webp" alt="" width="76" height="68" class="h-68 w-76 flex-none rounded-[8px]" />
                <span class="min-w-0 flex-1 whitespace-nowrap text-[12.5px] leading-[22px]"><b class="block text-[14px]">Premium Detail</b><span class="flex items-center gap-8"><Calendar size={14} />14 Mar 2025, 02:00 PM</span><span class="flex items-center gap-8"><MapPin size={14} />Kensington, London, SW7 2AZ</span></span>
                <button class="grid size-30 flex-none place-items-center rounded-full border-0 bg-primary" aria-label="Open job" onClick={preview}><ArrowRight size={16} /></button>
              </div>
            </Show>
          </section>
          <section class="card p-12">
            <div class="flex items-center gap-8"><i class="size-9 rounded-full bg-[#1fd13d]" /><h2 class="text-[15px]">Live Location</h2></div>
            <img src="/img/f-drv-map.webp" alt="Map showing the driver's route in London" width="326" height="140" class="mt-8 h-140 w-full rounded-[8px] object-cover" />
          </section>
          <section class="card p-12">
            <div class="flex items-center justify-between"><h2 class="text-[17px]">Driver Performance</h2><span class="flex items-center gap-6 text-[14px]">Last 30 Days<ChevronDown size={16} /></span></div>
            <div class="mt-8 grid grid-cols-4 gap-8">
              <For each={[[CircleCheck, '42', 'Jobs', '#1fd13d'], [Star, '4.9', 'Rating', '#f5b50a'], [Clock, '96%', 'On-Time', '#c9ced6'], [Coins, '£1,260', 'Earnings', '#f5b50a']] as const}>{([Icon, value, label, tone]) => (
                <span class="flex h-62 flex-col items-center justify-center rounded-[8px] bg-white/[.05] text-center leading-[19px]"><Icon size={19} style={{ color: tone }} /><b class="text-[17px]">{value}</b><span class="text-[11.5px]">{label}</span></span>
              )}</For>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
