import { A, useNavigate } from '@solidjs/router';
import { createResource, onCleanup, Show, For, Switch, Match, type JSX, type ParentProps, type Resource } from 'solid-js';
import { Dynamic, Portal } from 'solid-js/web';
import { CalendarPlus, CalendarDays, ChevronLeft, ClipboardList, House, LayoutGrid, MessageCircleMore, Star, Tag, User as UserIcon } from 'lucide-solid';
import { onEvent } from '../lib/api';
import { asset } from '../lib/config';
import { errorText } from '../lib/store';

/** Resource that reloads when a matching real-time event arrives. */
export function live<T>(fetcher: () => Promise<T>, events: string[] = []) {
  const [data, ctl] = createResource(fetcher);
  if (events.length) onCleanup(onEvent((e) => (events.includes(e) || e === 'resync') && void ctl.refetch()));
  return [data, ctl] as const;
}

/** Loading, error (with retry) and empty states around a resource. */
export function Loaded<T>(props: { res: Resource<T>; retry?: () => void; empty?: string; children: (data: T) => JSX.Element }) {
  return (
    <Switch fallback={<div class="flex justify-center py-80"><div class="spinner" role="status" aria-label="Loading" /></div>}>
      <Match when={props.res.error}>
        <div class="card mt-30 p-40 text-center">
          <p class="m-0 text-muted">{errorText(props.res.error)}</p>
          <Show when={props.retry}><button class="btn-red mt-24 rounded-full px-50 h-76" onClick={props.retry}>Try again</button></Show>
        </div>
      </Match>
      <Match when={props.res.latest !== undefined}>
        <Show when={!(props.empty && Array.isArray(props.res.latest) && !props.res.latest.length)} fallback={<div class="card mt-30 p-50 text-center text-muted">{props.empty}</div>}>
          {props.children(props.res.latest as T)}
        </Show>
      </Match>
    </Switch>
  );
}

export const Streaks = () => <div class="streaks" aria-hidden="true"><img src="/img/streak-left.png" alt="" /><img src="/img/streak-right.png" alt="" /></div>;
export const Logo = (p: { class?: string }) => <img src="/img/logo.png" alt="ASAP GO" class={`${/(^| )w-/.test(p.class ?? '') ? '' : 'w-168'} ${p.class ?? ''}`} />;

export function BackButton(props: { class?: string }) {
  const nav = useNavigate();
  return (
    <button class={`round-btn size-76 ${props.class ?? ''}`} aria-label="Back" onClick={() => (history.length > 1 ? nav(-1) : nav('/home'))}>
      <ChevronLeft class="size-42" stroke-width={2.4} />
    </button>
  );
}

/** Centred logo, title and subtitle with back button: the standard screen header in the references. */
export function Header(props: { title: string; subtitle?: string; right?: JSX.Element }) {
  return (
    <header class="relative text-center pt-10 -mx-4">
      <Streaks />
      <BackButton class="absolute left-20 top-22" />
      <div class="flex justify-center"><Logo /></div>
      <h1 class="m-0 mt-18 text-[49px] font-bold leading-[1.15]">{props.title}</h1>
      <Show when={props.subtitle}><p class="m-0 mt-6 text-[25px] text-fg/90">{props.subtitle}</p></Show>
      <div class="absolute right-20 top-22">{props.right}</div>
    </header>
  );
}

export function Button(props: ParentProps<{ kind?: 'red' | 'dark' | 'outline'; class?: string; onClick?: () => void; busy?: boolean; disabled?: boolean; type?: 'submit' | 'button' }>) {
  const look = () => ({ red: 'btn-red', dark: 'btn-dark', outline: 'btn-outline-red' })[props.kind ?? 'red'];
  return (
    <button type={props.type ?? 'button'} class={`${look()} flex items-center justify-center gap-18 rounded-full h-100 w-full text-[31px] font-semibold ${props.class ?? ''}`} disabled={props.disabled || props.busy} onClick={props.onClick}>
      <Show when={!props.busy} fallback={<span class="spinner !size-40" />}>{props.children}</Show>
    </button>
  );
}

const TABS = {
  main: [['/home', 'Home', House], ['/services', 'Services', LayoutGrid], ['/bookings', 'Bookings', CalendarDays], ['/messages', 'Messages', MessageCircleMore], ['/profile', 'Profile', UserIcon]],
  history: [['/home', 'Home', House], ['/services', 'Book Service', CalendarPlus], ['/bookings', 'Bookings', ClipboardList], ['/messages', 'Messages', MessageCircleMore], ['/profile', 'Profile', UserIcon]],
  offers: [['/home', 'Home', House], ['/services', 'Book Service', CalendarPlus], ['/bookings', 'Bookings', ClipboardList], ['/offers', 'Offers', Tag], ['/profile', 'Profile', UserIcon]],
} as const;

export function TabBar(props: { active: string; variant?: keyof typeof TABS }) {
  const variant = () => props.variant ?? 'main';
  return (
    <Portal>
      <nav class={`tabbar ${variant() === 'main' ? '' : 'pill'}`}>
        <div>
          <For each={TABS[variant()]}>
            {([href, label, icon]) => (
              <A href={href} classList={{ on: props.active === href }} replace>
                <Dynamic component={icon} class="size-44" stroke-width={2.1} fill={props.active === href && variant() === 'main' && href !== '/bookings' ? 'currentColor' : 'none'} />
                <span>{label}</span>
              </A>
            )}
          </For>
        </div>
      </nav>
    </Portal>
  );
}

export function Sheet(props: ParentProps<{ title: string; onClose: () => void }>) {
  return (
    <Portal>
      <div class="sheet-bg" onClick={(e) => e.target === e.currentTarget && props.onClose()}>
        <div class="sheet" role="dialog" aria-label={props.title}>
          <div class="flex items-center justify-between gap-20">
            <h2 class="m-0 text-[34px] font-bold">{props.title}</h2>
            <button class="round-btn size-64 text-[34px]" aria-label="Close" onClick={props.onClose}>×</button>
          </div>
          {props.children}
        </div>
      </div>
    </Portal>
  );
}

export function Avatar(props: { src?: string | null; name: string; class?: string }) {
  return (
    <Show when={props.src} fallback={<div class={`grid place-items-center rounded-full bg-primary/80 font-bold text-white flex-none ${props.class ?? 'size-100'}`}>{props.name.slice(0, 1)}</div>}>
      <img src={asset(props.src)} alt={props.name} class={`rounded-full object-cover flex-none ${props.class ?? 'size-100'}`} />
    </Show>
  );
}

export function Stars(props: { value: number; size?: string; onPick?: (n: number) => void; gap?: string }) {
  return (
    <div class={`flex ${props.gap ?? 'gap-4'}`}>
      <For each={[1, 2, 3, 4, 5]}>
        {(n) => (
          <button type="button" class="bg-transparent border-0 p-0 !opacity-100" disabled={!props.onPick} aria-label={`${n} stars`} onClick={() => props.onPick?.(n)}>
            <Star class={`${props.size ?? 'size-32'} ${n <= Math.round(props.value) ? 'text-warning' : 'text-line'}`} fill="currentColor" />
          </button>
        )}
      </For>
    </div>
  );
}
