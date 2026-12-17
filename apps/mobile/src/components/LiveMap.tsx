import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { createEffect, onCleanup, onMount } from 'solid-js';

export type Point = { lat: number; lng: number };
// OpenStreetMap's public tiles suit development only; set PUBLIC_TILE_URL to a keyed provider for production.
const TILE_URL = import.meta.env.PUBLIC_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const unit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 100;
const pinIcon = () => {
  const s = 80 * unit();
  return L.divIcon({ className: 'pin', iconSize: [s, s], iconAnchor: [s / 2, s * 0.92], html: `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path fill="#f60613" d="M12 1.8a8 8 0 0 0-8 8c0 5.6 8 12.6 8 12.6s8-7 8-12.6a8 8 0 0 0-8-8z"/><circle cx="12" cy="9.8" r="3" fill="#fff"/></svg>` });
};
const carIcon = () => {
  const s = 100 * unit();
  return L.divIcon({ className: 'pin', iconSize: [s, s], html: `<div style="width:${s}px;height:${s}px;border-radius:99px;background:rgba(246,6,19,.28);border:1.5px solid rgba(246,6,19,.6);display:grid;place-items:center"><img src="/img/car-white.png" alt="" style="width:${s * 0.92}px;height:auto;border-radius:99px;mix-blend-mode:normal"/></div>` });
};

export default function LiveMap(props: {
  class?: string; theme: 'dark' | 'light'; center: Point; zoom?: number;
  destination?: Point | null; provider?: Point | null; route?: [number, number][] | null;
  onPick?: (p: Point) => void; ref?: (controls: { zoom: (d: number) => void; recentre: () => void; toggle: () => void }) => void;
}) {
  let el!: HTMLDivElement;
  let map: L.Map | undefined;
  let dest: L.Marker | undefined;
  let car: L.Marker | undefined;
  let line: L.Polyline | undefined;
  let halo: L.CircleMarker | undefined;
  let theme = props.theme;
  let fitted = '';
  let resize: number | undefined;

  const fit = () => {
    const pts = [props.destination, props.provider].filter(Boolean) as Point[];
    if (pts.length === 2) map!.fitBounds(L.latLngBounds(pts.map((p) => [p.lat, p.lng])), { padding: [90 * unit(), 90 * unit()], maxZoom: 16 });
    else map!.setView([props.center.lat, props.center.lng], props.zoom ?? 13);
  };

  onMount(() => {
    map = L.map(el, { zoomControl: false, attributionControl: true }).setView([props.center.lat, props.center.lng], props.zoom ?? 13);
    map.attributionControl.setPrefix(false);
    L.tileLayer(TILE_URL, { attribution: '© OpenStreetMap', maxZoom: 19 }).addTo(map);
    if (props.onPick) map.on('click', (e) => props.onPick!({ lat: e.latlng.lat, lng: e.latlng.lng }));
    props.ref?.({
      zoom: (d) => map!.setZoom(map!.getZoom() + d),
      recentre: fit,
      toggle: () => { theme = theme === 'dark' ? 'light' : 'dark'; el.classList.toggle('map-dark', theme === 'dark'); },
    });
    resize = window.setTimeout(() => map?.invalidateSize(), 80);
  });

  createEffect(() => {
    const { destination: d, provider: p, route, center } = props;
    queueMicrotask(() => {
      if (!map) return;
      if (d) {
        halo ??= L.circleMarker([d.lat, d.lng], { radius: 55 * unit(), color: '#f60613', weight: 1, opacity: 0.35, fillOpacity: 0.16 }).addTo(map);
        halo.setLatLng([d.lat, d.lng]);
        dest ??= L.marker([d.lat, d.lng], { icon: pinIcon() }).addTo(map);
        dest.setLatLng([d.lat, d.lng]);
      }
      if (p) { car ??= L.marker([p.lat, p.lng], { icon: carIcon() }).addTo(map); car.setLatLng([p.lat, p.lng]); }
      else { car?.remove(); car = undefined; }
      line?.remove();
      if (route?.length) line = L.polyline(route, { color: '#f60613', weight: 8 * unit(), className: 'pin' }).addTo(map);
      // Refit when what is shown changes, not on every location tick.
      const key = `${!!p}:${d ? '' : `${center.lat},${center.lng}`}:${d?.lat},${d?.lng}`;
      if (key !== fitted) { fitted = key; fit(); }
      else if (p && !map.getBounds().contains([p.lat, p.lng])) fit();
    });
  });
  // Queued work may still run after the screen is gone, so drop the reference too.
  onCleanup(() => { clearTimeout(resize); map?.stop(); map?.remove(); map = undefined; });

  return <div ref={el} class={`${props.theme === 'dark' ? 'map-dark' : ''} ${props.class ?? ''}`} style={{ isolation: 'isolate' }} />;
}
