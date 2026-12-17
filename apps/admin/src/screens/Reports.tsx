import { ArrowRight, ArrowUpRight, Calendar, CalendarCheck, ChevronDown, ClipboardCheck, Download, Layers, Car, Star, Users, XCircle } from 'lucide-solid';
import { For } from 'solid-js';
import { exportCsv, preview } from '../lib/store';
import { areas, monthly, reportServices, revenueLine, topDrivers, trend } from '../lib/figma';
import { Kpi, Photo, Ring, Trend, curve } from '../lib/ui';

const REVENUE = revenueLine.map((v, i) => [55 + (i * 436) / (revenueLine.length - 1), 124 - (v / 1000) * 110] as const);
const REVENUE_LINE = curve(REVENUE);

const Drop = (p: { text: string; icon?: any; class?: string }) => (
  <span class={`input flex !h-41 items-center gap-12 text-[16px] ${p.class ?? ''}`}>{p.icon ? <p.icon size={19} /> : null}<span class="flex-1">{p.text}</span><ChevronDown size={18} /></span>
);

export default function Reports() {
  const csv = () => exportCsv('asapgo-monthly-summary', [['Month', 'Bookings', 'Completed', 'Revenue', 'New customers', 'Avg. rating'], ...monthly]);
  return (
    <>
      <div class="flex items-center gap-17">
        <Drop class="w-288" icon={Calendar} text="Last 30 Days" />
        <Drop class="w-268" text="All Services" />
        <Drop class="w-202" text="All Drivers" />
        <Drop class="w-200" text="All Areas" />
        <button class="red ml-auto !h-40 !w-161 !rounded-[7px] !px-0 text-[16px]" onClick={csv}><Download size={18} />Export Report</button>
      </div>

      <div class="mt-16 flex items-center gap-16">
        <Kpi icon={CalendarCheck} tint="green" value="286" label="Total Bookings" width={246} class="!h-100" sub={<Trend up value="+18%" note="vs previous 30 days" />} />
        <Kpi icon={Layers} tint="blue" value="£8,460.00" label="Total Revenue" width={239} class="!h-100" sub={<Trend up value="+22%" />} />
        <Kpi icon={ClipboardCheck} tint="yellow" value="256" label="Completed Jobs" width={229} class="!h-100" sub={<Trend up value="+20%" />} />
        <Kpi icon={XCircle} tint="red" value="18" label="Cancelled Jobs" width={230} class="!h-100" sub={<Trend up={false} value="-12%" />} />
        <Kpi icon={Star} tint="purple" value="4.9" label="Avg. Customer Rating" width={241} class="!h-100" sub={<span class="block text-[12px]">(986 Reviews)</span>} />
      </div>

      <div class="mt-18 flex items-start gap-14">
        <section class="card h-245 w-516 flex-none px-16 pt-14">
          <h2 class="text-[18px]">Revenue Overview</h2>
          <div class="mt-8 flex items-baseline gap-14"><b class="text-[28px]">£8,460.00</b><Trend up value="+22%" note="vs previous period" /></div>
          <svg viewBox="0 0 495 155" class="-ml-2 mt-2 w-full" role="img" aria-label="Revenue over the last 30 days">
            <defs><linearGradient id="revFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e30d19" stop-opacity=".65" /><stop offset="1" stop-color="#e30d19" stop-opacity=".05" /></linearGradient></defs>
            <For each={[[1000, '1,000'], [800, '800'], [600, '600'], [400, '400'], [200, '200'], [0, '0']] as const}>{([v, l]) => <text x="37" y={128 - (v / 1000) * 110} fill="#fff" font-size="12.5" text-anchor="end">{l}</text>}</For>
            <path d={`${REVENUE_LINE} L491,124 L55,124Z`} fill="url(#revFade)" />
            <path d={REVENUE_LINE} fill="none" stroke="#f5222d" stroke-width="2.6" />
            <For each={REVENUE}>{([x, y], i) => (i() % 2 === 1 ? <circle cx={x} cy={y} r="3.2" fill="#ff3b47" /> : null)}</For>
            <For each={['Mar 1', 'Mar 5', 'Mar 9', 'Mar 13', 'Mar 17', 'Mar 21', 'Mar 25', 'Mar 29']}>{(l, i) => <text x={55 + i() * 62.3} y="146" fill="#fff" font-size="12.5" text-anchor={i() === 7 ? 'end' : 'middle'}>{l}</text>}</For>
          </svg>
        </section>

        <section class="card h-245 w-397 flex-none px-16 pt-14">
          <h2 class="text-[18px]">Bookings by Service</h2>
          <div class="mt-10 flex items-center gap-14">
            <Ring size={172} stroke={16} gap={0.6} parts={reportServices.map(([, v, c]) => [v, c])}>
              <text x="50" y="49" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">286</text>
              <text x="50" y="60" text-anchor="middle" fill="#fff" font-size="7.5">Bookings</text>
            </Ring>
            <ul class="m-0 flex-1 list-none p-0 text-[13.5px]">
              <For each={reportServices}>{([l, v, c]) => <li class="flex items-center gap-10 py-6"><i class="size-12 flex-none rounded-full" style={{ background: c }} /><span class="flex-1 whitespace-nowrap">{l}</span><b class="font-semibold">{v}%</b></li>}</For>
            </ul>
          </div>
        </section>

        <section class="card h-245 w-308 flex-none px-14 pt-14">
          <h2 class="text-[18px]">Key Insights</h2>
          <div class="mt-9 flex flex-col gap-6">
            <For each={[[ArrowUpRight, '#27d443', '#0c2d12', '+22%', 'Revenue Growth'], [Users, '#1d9bf0', '#08263f', '+18%', 'New Customers'], [Car, '#a86bf5', '#24123f', '+16%', 'Driver Productivity'], [Star, '#f9bd0b', '#32260a', '4.9/5', 'Customer Satisfaction']] as const}>{([Icon, fg, bg, value, label]) => (
              <span class="flex h-40 items-center gap-10 rounded-[8px] bg-white/[.04] pr-10"><span class="grid size-40 flex-none place-items-center rounded-[8px]" style={{ background: bg, color: fg }}><Icon size={22} /></span><b class="w-66 flex-none text-[23px] font-semibold">{value}</b><span class="whitespace-nowrap text-[13px]">{label}</span></span>
            )}</For>
          </div>
        </section>
      </div>

      <div class="mt-14 flex items-start gap-14">
        <section class="card h-200 w-492 flex-none px-16 pt-12">
          <h2 class="text-[18px]">Bookings Trend</h2>
          <svg viewBox="0 0 460 160" class="mt-2 w-full" role="img" aria-label="Bookings per week">
            <defs><linearGradient id="barFade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f3202b" /><stop offset="1" stop-color="#8a0b13" /></linearGradient></defs>
            <For each={[0, 10, 20, 30, 40, 50]}>{(v) => <text x="26" y={129 - (v / 50) * 109 + 4} fill="#fff" font-size="12.5" text-anchor="end">{v}</text>}</For>
            <For each={trend}>{([label, v], i) => {
              const x = 62 + i() * 88, h = (v / 50) * 109;
              return <g><rect x={x - 26} y={129 - h} width="52" height={h} rx="3" fill="url(#barFade)" /><text x={x} y={129 - h - 6} fill="#fff" font-size="13" font-weight="700" text-anchor="middle">{v}</text><text x={x} y="148" fill="#fff" font-size="12.5" text-anchor="middle">{label}</text></g>;
            }}</For>
          </svg>
        </section>

        <section class="card h-200 w-341 flex-none px-16 pt-12">
          <h2 class="text-[18px]">Jobs by Status</h2>
          <div class="mt-14 flex items-center gap-18">
            <Ring size={132} stroke={15} gap={0.5} parts={[[89, '#19b53a'], [4, '#1d8cf0'], [7, '#f4222c']]}>
              <text x="50" y="49" text-anchor="middle" fill="#fff" font-size="14" font-weight="700">286</text>
              <text x="50" y="62" text-anchor="middle" fill="#fff" font-size="9">Jobs</text>
            </Ring>
            <ul class="m-0 flex-1 list-none whitespace-nowrap p-0 text-[12.5px]">
              <For each={[['#19b53a', 'Completed', '256 (89%)'], ['#1d8cf0', 'In Progress', '12 (4%)'], ['#f4222c', 'Cancelled', '18 (7%)']]}>{([c, l, v]) => <li class="flex items-center gap-8 py-7"><i class="size-11 flex-none rounded-full" style={{ background: c }} /><span class="flex-1 whitespace-nowrap">{l}</span><b class="font-semibold">{v}</b></li>}</For>
            </ul>
          </div>
        </section>

        <section class="card h-200 w-382 flex-none px-16 pt-12">
          <div class="flex items-center justify-between"><h2 class="text-[18px]">Top Performing Drivers</h2><button class="flex items-center gap-4 border-0 bg-transparent text-[13.5px] text-primary" onClick={preview}>View All<ArrowRight size={14} /></button></div>
          <For each={topDrivers}>{(d, i) => (
            <div class="mt-7 flex h-42 items-center gap-12">
              <Photo src={`f-top-${i()}`} size={42} />
              <span class="flex-1 leading-[18px]"><b class="block text-[14.5px] font-medium">{d.name}</b><span class="text-[13px]">{d.jobs}</span></span>
              <b class="text-[15px]">{d.amount}</b>
              <span class="badge !h-24 !bg-[#17a02d] !px-10 !text-[12px]">★ {d.rating}</span>
            </div>
          )}</For>
        </section>
      </div>

      <div class="mt-14 flex items-start gap-14">
        <section class="card h-217 w-479 flex-none px-16 pt-14">
          <h2 class="text-[18px]">Revenue by Area</h2>
          <div class="mt-12 flex flex-col gap-0">
            <For each={areas}>{([name, w, amount, pct]) => (
              <div class="flex h-32 items-center gap-12 text-[14.5px]">
                <span class="w-86">{name}</span>
                <span class="relative h-17 w-230"><i class="absolute left-0 top-0 h-17 rounded-[3px] bg-[linear-gradient(90deg,#f3202b,#c10d17)]" style={{ width: `${(w / 100) * 215}px` }} /></span>
                <span class="w-74 text-right">{amount}</span><span class="w-34 text-right">{pct}</span>
              </div>
            )}</For>
          </div>
        </section>
        <section class="card h-217 w-750 flex-none px-14 pt-14">
          <h2 class="px-2 text-[18px]">Monthly Performance Summary</h2>
          <table class="table mt-10 table-fixed [&_td]:!h-39 [&_td]:!text-[14.5px] [&_th]:!text-[13px]">
            <thead><tr class="[&_th]:!bg-transparent"><th class="!pl-14">Month</th><th class="text-center">Bookings</th><th class="text-center">Completed</th><th class="text-center">Revenue</th><th class="text-center">New Customers</th><th class="text-center">Avg. Rating</th></tr></thead>
            <tbody>
              <For each={monthly}>{(r, i) => (
                <tr class={i() === 0 ? 'bg-[#3a0c14]' : ''}>
                  <td class="!pl-14">{r[0]}</td><td class="!text-center">{r[1]}</td><td class="!text-center">{r[2]}</td><td class="!text-center">{r[3]}</td><td class="!text-center">{r[4]}</td>
                  <td class="!text-center"><span class="inline-flex items-center gap-8"><Star size={17} class="fill-[#f5b50a] text-[#f5b50a]" />{r[5]}</span></td>
                </tr>
              )}</For>
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
