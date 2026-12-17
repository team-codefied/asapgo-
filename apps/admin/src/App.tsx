import { A, HashRouter, Route, useLocation, useNavigate } from '@solidjs/router';
import { createSignal, For, lazy, onCleanup, onMount, Show, Suspense, type ParentProps } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { BarChart3, Bell, CalendarDays, ChevronDown, CreditCard, Gift, House, Layers, MapPin, Settings, Users } from 'lucide-solid';
import { DEMO_PASSWORD } from '@asapgo/shared/demo';
import { data, message } from './lib/store';
// Each screen is fetched when it is first opened, so the first load stays small.
const Reports = lazy(() => import('./screens/Reports'));
const Bookings = lazy(() => import('./screens/Bookings'));
const Customers = lazy(() => import('./screens/People').then((m) => ({ default: m.Customers })));
const Drivers = lazy(() => import('./screens/People').then((m) => ({ default: m.Drivers })));
const Services = lazy(() => import('./screens/Services'));
const Payments = lazy(() => import('./screens/Payments'));
const Promotions = lazy(() => import('./screens/Promotions'));
const Dashboard = lazy(() => import('./screens/Other').then((m) => ({ default: m.Dashboard })));
const Tracking = lazy(() => import('./screens/Other').then((m) => ({ default: m.Tracking })));
const Support = lazy(() => import('./screens/Other').then((m) => ({ default: m.Support })));

const SESSION = 'asapgo.admin.signedIn';
const [signedIn, setSignedIn] = createSignal(sessionStorage.getItem(SESSION) === '1');
export function signOut() { sessionStorage.removeItem(SESSION); setSignedIn(false); }

const NAV = [
  ['/', 'Dashboard', House], ['/bookings', 'Bookings & Jobs', CalendarDays], ['/tracking', 'Live Tracking', MapPin], ['/drivers', 'Drivers & Customers', Users],
  ['/services', 'Services & Pricing', Layers], ['/payments', 'Payments & Transactions', CreditCard], ['/promotions', 'Promotions & Referrals', Gift], ['/reports', 'Reports & Analytics', BarChart3],
] as const;
const TITLES: Record<string, [string, string]> = {
  '/': ['Dashboard', "Today's activity across ASAP GO"],
  '/bookings': ['Bookings & Job Management', 'View, manage and assign service requests to drivers'],
  '/tracking': ['Live Tracking', 'Where your drivers are now'],
  '/drivers': ['Drivers', 'Manage driver accounts, availability, assigned jobs and performance'],
  '/customers': ['Customers', 'Manage customer accounts, bookings, payments and activity'],
  '/services': ['Services & Pricing', 'Manage service categories, details, pricing and add-ons'],
  '/payments': ['Payments & Transactions', 'Track payments, transactions, refunds and driver settlements'],
  '/promotions': ['Promotions & Referrals', 'Create offers, manage discount campaigns and track referral rewards'],
  '/reports': ['Reports & Analytics', 'Track performance, revenue, bookings, drivers and overall business growth'],
  '/settings': ['Settings & Support', 'Support requests and dashboard settings'],
};

// Once the page has settled, fetch the other screens in the background so opening one is instant.
const warm = () => { for (const load of [() => import('./screens/Bookings'), () => import('./screens/People'), () => import('./screens/Services'), () => import('./screens/Payments'), () => import('./screens/Promotions'), () => import('./screens/Reports'), () => import('./screens/Other')]) load().catch(() => {}); };

function Shell(p: ParentProps) {
  onMount(() => { setTimeout(warm, 400); });
  const loc = useLocation();
  const nav = useNavigate();
  const [menu, setMenu] = createSignal(false);
  const title = () => TITLES[loc.pathname] ?? TITLES['/']!;
  const current = (href: string) => loc.pathname === href || (href === '/drivers' && loc.pathname === '/customers');
  const open = () => data.tickets.filter((t) => t.open).length;
  return (
    <div class="flex min-h-[1000px]">
      <aside class="relative flex w-218 flex-none flex-col border-r border-white/8 bg-[#0a0b0e]">
        <div class="flex h-80 items-center justify-center border-b border-white/8"><img src="/img/logo.png" alt="ASAP GO" class="w-118" /></div>
        <nav class="relative z-10 mt-18 flex flex-col gap-6 px-8">
          <For each={NAV}>{([href, label, icon]) => (
            <A href={href} end class={`flex min-h-50 items-center gap-22 rounded-[10px] py-10 pl-19 pr-6 text-[15.5px] leading-[21px] text-white no-underline ${current(href) ? 'bg-[linear-gradient(90deg,#f60613,#9c000a)] font-medium' : ''}`}>
              <Dynamic component={icon} size={27} stroke-width={1.6} class="flex-none" /><span class="w-134">{label}</span>
            </A>
          )}</For>
        </nav>
        <img src="/img/sidebar-car.png" alt="" class="pointer-events-none absolute bottom-80 left-0 w-216 [mask-image:linear-gradient(0deg,transparent,#000_8%,#000_80%,transparent)]" />
        <div class="relative z-10 mt-auto border-t border-white/8 px-8 py-14">
          <A href="/settings" class={`flex min-h-46 items-center gap-22 rounded-[10px] pl-19 text-[15.5px] text-white no-underline ${current('/settings') ? 'bg-[linear-gradient(90deg,#f60613,#9c000a)]' : ''}`}><Settings size={27} stroke-width={1.6} />Settings & Support</A>
        </div>
      </aside>
      <div class="min-w-0 flex-1">
        <header class="flex h-80 items-center gap-20 border-b border-white/8 bg-[#101216] px-26">
          <div class="flex-1">
            <h1 class="m-0 text-[27px] font-bold leading-[31px]">{title()[0]}</h1>
            <p class="m-0 text-[16px] leading-[20px]">{title()[1]}</p>
          </div>
          <div class="flex gap-6" classList={{ hidden: loc.pathname !== '/drivers' && loc.pathname !== '/customers' }}>
            <For each={['drivers', 'customers'] as const}>{(x) => <A href={`/${x}`} class={`rounded-full border border-solid px-14 py-5 text-[13px] capitalize text-white no-underline ${loc.pathname === `/${x}` ? 'border-primary bg-primary/25' : 'border-white/15'}`}>{x}</A>}</For>
          </div>
          <button class="icon relative !size-46 !rounded-full" aria-label={`${open()} open support requests`} onClick={() => nav('/settings')}>
            <Bell size={20} /><Show when={open()}><i class="absolute right-9 top-8 size-8 rounded-full bg-primary" /></Show>
          </button>
          <div class="relative">
            <button class="flex items-center gap-14 border-0 bg-transparent p-0 text-left" onClick={() => setMenu(!menu())}>
              <span class="grid size-46 place-items-center rounded-full bg-[#b4474f] text-[18px] font-bold">A</span>
              <span class="w-110"><b class="block text-[19px] font-medium leading-[22px]">Akram</b><span class="text-[16px]">Super Admin</span></span>
              <ChevronDown size={18} />
            </button>
            <Show when={menu()}><div class="card absolute right-0 top-54 z-50 w-170 p-8"><button class="ghost w-full" onClick={signOut}>Sign out</button></div></Show>
          </div>
        </header>
        <main class="pb-24 pl-19 pr-12 pt-18" onClick={() => setMenu(false)}><Suspense>{p.children}</Suspense></main>
      </div>
    </div>
  );
}

function SignIn() {
  const [email, setEmail] = createSignal('admin@asapgo.test');
  const [password, setPassword] = createSignal('');
  const [error, setError] = createSignal('');
  return (
    <div class="grid min-h-[900px] place-items-center">
      <form class="card w-360 p-30" onSubmit={(e) => {
        e.preventDefault();
        if (email().trim().toLowerCase() !== 'admin@asapgo.test' || password() !== DEMO_PASSWORD) return setError('Email or password is incorrect');
        sessionStorage.setItem(SESSION, '1');
        setSignedIn(true);
      }}>
        <img src="/img/logo.png" alt="ASAP GO" class="mx-auto w-150" />
        <h1 class="mb-0 mt-18 text-center text-[22px]">Admin sign in</h1>
        <label class="mt-18 block"><span class="mb-4 block text-white/70">Email</span><input class="input w-full" type="email" value={email()} onInput={(e) => setEmail(e.currentTarget.value)} /></label>
        <label class="mt-12 block"><span class="mb-4 block text-white/70">Password</span><input class="input w-full" type="password" value={password()} onInput={(e) => setPassword(e.currentTarget.value)} /></label>
        <Show when={error()}><p role="alert" class="mb-0 text-primary">{error()}</p></Show>
        <button class="red mt-20 w-full">Sign in</button>
        <p class="mb-0 mt-14 text-center text-[12px] text-white/60">Alpha test account: password {DEMO_PASSWORD}<br />This sign-in does not protect real data.</p>
      </form>
    </div>
  );
}

export default function App() {
  // The designs are 1500px wide; scale to whatever window they are shown in.
  const fit = () => { document.documentElement.style.zoom = String(Math.max(0.7, window.innerWidth / 1500)); };
  fit();
  window.addEventListener('resize', fit);
  onCleanup(() => window.removeEventListener('resize', fit));
  return (
    <>
      <Show when={signedIn()} fallback={<SignIn />}>
        <HashRouter root={Shell}>
          <Route path="/" component={Dashboard} />
          <Route path="/bookings" component={Bookings} />
          <Route path="/tracking" component={Tracking} />
          <Route path="/drivers" component={Drivers} />
          <Route path="/customers" component={Customers} />
          <Route path="/services" component={Services} />
          <Route path="/payments" component={Payments} />
          <Route path="/promotions" component={Promotions} />
          <Route path="/reports" component={Reports} />
          <Route path="/settings" component={Support} />
        </HashRouter>
      </Show>
      <Show when={message()}><div role="status" class="card fixed bottom-24 right-24 z-[3000] px-20 py-14 text-[14px] shadow-2xl">{message()}</div></Show>
    </>
  );
}
