import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount, type JSX, type ParentProps } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Search } from 'lucide-solid';
import type * as Leaflet from 'leaflet';

export const TINT = { green: ['#0c2d12', '#27d443'], blue: ['#08263f', '#1d9bf0'], yellow: ['#32260a', '#f9bd0b'], red: ['#3a0c10', '#ff3b47'], purple: ['#24123f', '#a86bf5'], grey: ['#1f2227', '#c3c7cf'] } as const;
export type Tint = keyof typeof TINT;

export function Stat(p: { icon: any; tint: Tint; value: string | number; label: string; change?: number; note?: string }) {
  return (
    <div class="card flex min-w-0 flex-1 items-center gap-14 p-14">
      <span class="grid size-58 flex-none place-items-center rounded-[10px]" style={{ background: TINT[p.tint][0], color: TINT[p.tint][1] }}><Dynamic component={p.icon} size={30} /></span>
      <span class="min-w-0">
        <b class="block text-[22px] leading-[26px]">{p.value}</b>
        <span class="block leading-[16px]">{p.label}</span>
        <Show when={p.change !== undefined}>
          <span class={`flex items-center gap-4 text-[12px] font-semibold ${p.change! >= 0 ? 'text-[#27d443]' : 'text-primary'}`}>{p.change! >= 0 ? <ArrowUp size={12} /> : <ArrowDown size={12} />}{p.change! >= 0 ? '+' : ''}{p.change}%</span>
        </Show>
        <Show when={p.note}><span class="block text-[11.5px] text-white/70">{p.note}</span></Show>
      </span>
    </div>
  );
}

export function Panel(p: ParentProps<{ title?: string; right?: JSX.Element; class?: string }>) {
  return (
    <section class={`card min-w-0 p-16 ${p.class ?? ''}`}>
      <Show when={p.title}><div class="mb-12 flex items-center justify-between gap-12"><h2>{p.title}</h2>{p.right}</div></Show>
      {p.children}
    </section>
  );
}

export function Tabs<T extends string>(p: { items: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div class="flex gap-6">
      <For each={p.items}>{([id, label]) => <button class={`border-0 border-b-3 border-solid bg-transparent px-14 py-10 text-[13.5px] ${p.value === id ? 'border-primary font-bold' : 'border-transparent'}`} onClick={() => p.onPick(id)}>{label}</button>}</For>
    </div>
  );
}

export const SearchBox = (p: { value: string; onInput: (v: string) => void; placeholder: string }) => (
  <label class="input flex flex-1 items-center gap-10"><Search size={16} /><input class="min-w-0 flex-1 border-0 bg-transparent" placeholder={p.placeholder} value={p.value} onInput={(e) => p.onInput(e.currentTarget.value)} /></label>
);
type Option = string | [string, string];
const options = (list: Option[], value?: string) => <For each={list}>{(o) => { const [v, l] = typeof o === 'string' ? [o, o] : o; return <option value={v} selected={v === value}>{l}</option>; }}</For>;
export const Select = (p: { value: string; onPick: (v: string) => void; options: Option[]; class?: string; label: string }) => (
  <span class={`relative inline-block ${p.class ?? ''}`}>
    <select aria-label={p.label} class="input w-full cursor-pointer appearance-none pr-34" onChange={(e) => p.onPick(e.currentTarget.value)}>{options(p.options, p.value)}</select>
    <ChevronDown size={16} class="pointer-events-none absolute right-12 top-1/2 -translate-y-1/2" />
  </span>
);
export const Toggle = (p: { on: boolean; onChange: (v: boolean) => void; label: string }) => (
  <button type="button" role="switch" aria-checked={p.on} aria-label={p.label} class={`relative h-26 w-46 flex-none rounded-full border-0 p-0 ${p.on ? 'bg-[#11a82c]' : 'bg-[#3a3d43]'}`} onClick={(e) => { e.stopPropagation(); p.onChange(!p.on); }}>
    <span class="absolute top-3 size-20 rounded-full bg-white" style={{ left: p.on ? '23px' : '3px' }} />
  </button>
);

const TONE: Record<string, string> = { Completed: 'g', Active: 'g', Online: 'g', 'On Job': 'g', Paid: 'g', Credited: 'g', 'In Progress': 'b', 'On Break': 'b', Assigned: 'y', Unassigned: 'r', Refunded: 'r', Pending: 's', Cancelled: 's', Inactive: 's', Offline: 's' };
export const Badge = (p: { text: string }) => <span class={`badge ${TONE[p.text] ?? 's'}`}>{p.text}</span>;
export const Face = (p: { src?: string | null; name: string; size?: number }) => (
  <Show when={p.src} fallback={<span class="grid flex-none place-items-center rounded-full bg-[#5b2530] font-bold" style={{ width: `${p.size ?? 32}px`, height: `${p.size ?? 32}px` }}>{p.name[0]}</span>}>
    <img src={p.src!} alt="" class="flex-none rounded-full object-cover" style={{ width: `${p.size ?? 32}px`, height: `${p.size ?? 32}px` }} />
  </Show>
);

/** Pages a list; returns to page one when the list shrinks below the current page. */
export function paged<T>(list: () => T[], size: number) {
  const [page, setPage] = createSignal(1);
  const pages = createMemo(() => Math.max(1, Math.ceil(list().length / size)));
  createEffect(() => { if (page() > pages()) setPage(1); });
  const rows = createMemo(() => list().slice((page() - 1) * size, page() * size));
  const Pager = (p: { noun: string }) => {
    const numbers = () => {
      const set = [...new Set([1, page() - 1, page(), page() + 1, pages()])].filter((n) => n >= 1 && n <= pages()).sort((a, b) => a - b);
      return set.flatMap((n, i) => (i && n - set[i - 1]! > 1 ? [0, n] : [n]));
    };
    return (
      <div class="flex items-center justify-between pt-14">
        <span class="text-white/70">Showing {list().length ? (page() - 1) * size + 1 : 0}–{Math.min(page() * size, list().length)} of {list().length} {p.noun}</span>
        <div class="flex gap-6">
          <button class="icon" aria-label="Previous page" disabled={page() === 1} onClick={() => setPage(page() - 1)}><ChevronLeft size={15} /></button>
          <For each={numbers()}>{(n) => (n ? <button class={n === page() ? 'icon !bg-primary' : 'icon'} onClick={() => setPage(n)}>{n}</button> : <span class="self-center">…</span>)}</For>
          <button class="icon" aria-label="Next page" disabled={page() === pages()} onClick={() => setPage(page() + 1)}><ChevronRight size={15} /></button>
        </div>
      </div>
    );
  };
  return { rows, Pager };
}

/* ---------- charts ---------- */
export function AreaChart(p: { values: number[]; labels: string[]; height?: number; format?: (n: number) => string }) {
  const W = 500, H = () => p.height ?? 150;
  const max = () => { const m = Math.max(1, ...p.values); const step = 10 ** Math.floor(Math.log10(m)); return Math.ceil(m / step) * step; };
  const pts = () => p.values.map((v, i) => [44 + (i * (W - 50)) / Math.max(1, p.values.length - 1), 8 + (1 - v / max()) * (H() - 30)] as const);
  const line = () => pts().map(([x, y], i) => (i ? `C${(pts()[i - 1]![0] + x) / 2},${pts()[i - 1]![1]} ${(pts()[i - 1]![0] + x) / 2},${y} ${x},${y}` : `M${x},${y}`)).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H()}`} class="w-full" role="img" aria-label="Trend chart">
      <defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f60613" stop-opacity=".55" /><stop offset="1" stop-color="#f60613" stop-opacity="0" /></linearGradient></defs>
      <For each={[0, 0.25, 0.5, 0.75, 1]}>{(t) => <><line x1="44" x2={W - 6} y1={8 + t * (H() - 30)} y2={8 + t * (H() - 30)} stroke="rgba(255,255,255,.08)" /><text x="36" y={12 + t * (H() - 30)} fill="#c4c6cb" font-size="10" text-anchor="end">{Math.round(max() * (1 - t))}</text></>}</For>
      <path d={`${line()} L${W - 6},${H() - 22} L44,${H() - 22}Z`} fill="url(#fade)" />
      <path d={line()} fill="none" stroke="#f60613" stroke-width="3" />
      <For each={pts()}>{([x, y], i) => <circle cx={x} cy={y} r="3" fill="#fff" stroke="#f60613" stroke-width="2"><title>{`${p.labels[i()]}: ${p.format?.(p.values[i()]!) ?? p.values[i()]}`}</title></circle>}</For>
      <For each={p.labels}>{(l, i) => <Show when={i() % Math.ceil(p.labels.length / 8) === 0}><text x={pts()[i()]![0]} y={H() - 6} fill="#fff" font-size="10" text-anchor="middle">{l}</text></Show>}</For>
    </svg>
  );
}
export function Donut(p: { parts: { label: string; value: number; color: string }[]; caption: string; size?: number }) {
  const total = () => p.parts.reduce((s, x) => s + x.value, 0);
  const C = 2 * Math.PI * 40;
  return (
    <div class="flex items-center gap-18">
      <svg viewBox="0 0 100 100" style={{ width: `${p.size ?? 160}px` }} class="flex-none" role="img" aria-label={p.caption}>
        <For each={p.parts}>{(x, i) => {
          const before = () => p.parts.slice(0, i()).reduce((s, y) => s + y.value, 0);
          return <circle cx="50" cy="50" r="40" fill="none" stroke={x.color} stroke-width="17" stroke-dasharray={`${(x.value / (total() || 1)) * C} ${C}`} stroke-dashoffset={-(before() / (total() || 1)) * C} transform="rotate(-90 50 50)" />;
        }}</For>
        <text x="50" y="50" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">{total()}</text>
        <text x="50" y="62" text-anchor="middle" fill="#fff" font-size="8">{p.caption}</text>
      </svg>
      <ul class="m-0 min-w-0 flex-1 list-none p-0">
        <For each={p.parts}>{(x) => <li class="flex items-center gap-8 py-3 text-[12px]"><i class="size-10 flex-none rounded-full" style={{ background: x.color }} /><span class="flex-1 whitespace-nowrap">{x.label}</span><b>{Math.round((x.value / (total() || 1)) * 100)}%</b></li>}</For>
      </ul>
    </div>
  );
}

export function LiveMap(p: { class?: string; points: { lat: number; lng: number; label: string }[]; route?: boolean }) {
  let el!: HTMLDivElement;
  // The map library is only fetched when a map is on screen.
  let L: typeof Leaflet | undefined;
  let map: Leaflet.Map | undefined;
  let layer: Leaflet.LayerGroup | undefined;
  let resize: number | undefined;
  const draw = () => {
    if (!L || !map || !layer) return;
    layer.clearLayers();
    const all = p.points.map((x) => [x.lat, x.lng] as [number, number]);
    p.points.forEach((x) => L!.circleMarker([x.lat, x.lng], { radius: 7, color: '#fff', weight: 2, fillColor: '#f60613', fillOpacity: 1 }).bindTooltip(x.label).addTo(layer!));
    if (p.route && all.length > 1) L!.polyline(all, { color: '#f60613', weight: 4 }).addTo(layer);
    if (all.length > 1) map.fitBounds(L.latLngBounds(all), { padding: [30, 30], maxZoom: 14, animate: false });
    else if (all[0]) map.setView(all[0], 13, { animate: false });
  };
  onMount(async () => {
    L = (await import('leaflet')).default;
    await import('leaflet/dist/leaflet.css');
    if (!el.isConnected) return;
    map = L.map(el, { zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView([51.5074, -0.1278], 11, { animate: false });
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
    layer = L.layerGroup().addTo(map);
    resize = window.setTimeout(() => { map?.invalidateSize(); draw(); }, 80);
  });
  createEffect(() => { p.points.forEach((x) => x.lat + x.lng); draw(); });
  onCleanup(() => { clearTimeout(resize); map?.stop(); map?.remove(); map = undefined; });
  return <div ref={el} class={`map-dark overflow-hidden rounded-[10px] ${p.class ?? ''}`} style={{ isolation: 'isolate' }} />;
}

/* ---------- pieces shared by the screens drawn from the designs ---------- */
export const Check = (p: { on?: boolean; class?: string }) => (
  <span class={`grid size-18 flex-none place-items-center rounded-[4px] border-2 border-solid ${p.on ? 'border-primary bg-primary' : 'border-white/75'} ${p.class ?? ''}`}>{p.on ? <Check2 /> : null}</span>
);
const Check2 = () => <svg viewBox="0 0 12 12" class="size-12"><path d="M2 6.3 4.7 9 10 3.2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>;

/** A photo cut from the design, shown at its design size. */
export const Photo = (p: { src: string; size: number; class?: string; dot?: boolean }) => (
  <span class="relative inline-block flex-none" style={{ width: `${p.size}px`, height: `${p.size}px` }}>
    <img src={`/img/${p.src}.webp`} alt="" width={p.size} height={p.size} class={`size-full rounded-full object-cover ${p.class ?? ''}`} />
    {p.dot ? <i class="absolute bottom-0 right-0 size-12 rounded-full border-2 border-solid border-[#101216] bg-[#1fd13d]" /> : null}
  </span>
);

/** The summary cards along the top of a screen. */
export function Kpi(p: { icon: any; tint: Tint; value: string | number; label: string; sub?: JSX.Element; width?: number; class?: string }) {
  return (
    <div class={`card flex h-90 flex-none items-center gap-14 px-14 ${p.class ?? ''}`} style={p.width ? { width: `${p.width}px` } : undefined}>
      <span class="grid size-56 flex-none place-items-center rounded-[12px]" style={{ background: TINT[p.tint][0], color: TINT[p.tint][1] }}><Dynamic component={p.icon} size={32} stroke-width={1.7} /></span>
      <span class="min-w-0">
        <b class="block text-[25px] font-bold leading-[30px]">{p.value}</b>
        <span class="block whitespace-nowrap text-[14px] leading-[19px]">{p.label}</span>
        {p.sub}
      </span>
    </div>
  );
}
export const Trend = (p: { value: string; up: boolean; note?: string }) => (
  <span class={`flex items-center gap-4 whitespace-nowrap text-[13.5px] font-semibold ${p.up ? 'text-[#1fd13d]' : 'text-[#ff3b47]'}`}>{p.up ? <ArrowUp size={14} /> : <ArrowDown size={14} />}{p.value}{p.note ? <span class="ml-3 text-[11.5px] font-normal text-white">{p.note}</span> : null}</span>
);

/** A smooth SVG path through the points. */
export const curve = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => (i ? `C${(pts[i - 1]![0] + x) / 2},${pts[i - 1]![1]} ${(pts[i - 1]![0] + x) / 2},${y} ${x},${y}` : `M${x},${y}`)).join(' ');
/** A ring split into coloured parts, drawn clockwise from the top. */
export function Ring(p: { parts: [number, string][]; size: number; stroke: number; gap?: number; children?: JSX.Element }) {
  const r = 50 - p.stroke / 2;
  const C = 2 * Math.PI * r;
  const total = p.parts.reduce((s, x) => s + x[0], 0);
  return (
    <svg viewBox="0 0 100 100" style={{ width: `${p.size}px`, height: `${p.size}px` }} class="flex-none" role="img" aria-label="Chart">
      <For each={p.parts}>{([v, color], i) => {
        const before = p.parts.slice(0, i()).reduce((s, x) => s + x[0], 0);
        return <circle cx="50" cy="50" r={r} fill="none" stroke={color} stroke-width={p.stroke} stroke-dasharray={`${Math.max(0, (v / total) * C - (p.gap ?? 0))} ${C}`} stroke-dashoffset={-(before / total) * C} transform="rotate(-90 50 50)" />;
      }}</For>
      {p.children}
    </svg>
  );
}
