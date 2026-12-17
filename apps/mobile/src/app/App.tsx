import { HashRouter, Route, useLocation, useNavigate } from '@solidjs/router';
import { createEffect, createSignal, ErrorBoundary, onCleanup, onMount, Show, type ParentProps } from 'solid-js';
import { App as NativeApp } from '@capacitor/app';
import { Network } from '@capacitor/network';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import '../styles/app.css';
import { onEvent, reloadUser, restoreSession, user } from '../lib/api';
import { isNative, localNotify } from '../lib/native';
import { errorText, notifyUser, toast } from '../lib/store';
import Splash from '../screens/Splash';
import Auth from '../screens/Auth';
import Home from '../screens/Home';
import Services from '../screens/Services';
import Vehicles from '../screens/Vehicles';
import Location from '../screens/Location';
import DateTime from '../screens/DateTime';
import Checkout from '../screens/Checkout';
import Confirmed from '../screens/Confirmed';
import Bookings from '../screens/Bookings';
import BookingDetail from '../screens/BookingDetail';
import Tracking from '../screens/Tracking';
import Updates from '../screens/Updates';
import { Chat, Messages } from '../screens/Chat';
import Offers from '../screens/Offers';
import Review from '../screens/Review';
import Profile from '../screens/Profile';
import Referral from '../screens/Referral';
import { Addresses, EditProfile, Notifications, Payments, Support, About } from '../screens/Account';
import { DriverEarnings, DriverHome, DriverJob, DriverProfile } from '../screens/Driver';

const [ready, setReady] = createSignal(false);
const [bootError, setBootError] = createSignal('');
const [offline, setOffline] = createSignal(false);
const qa = typeof location !== 'undefined' && location.search.includes('qa');

async function boot() {
  setBootError('');
  try {
    // Keep the splash up long enough to be seen; restore the session meanwhile.
    await Promise.all([restoreSession(), new Promise((r) => setTimeout(r, qa ? 0 : 1400))]);
    setReady(true);
  } catch (e) {
    setBootError(errorText(e));
  }
}

function Shell(props: ParentProps) {
  const nav = useNavigate();
  const loc = useLocation();

  onMount(() => {
    if (qa) document.documentElement.dataset.qa = '1';
    if (isNative) {
      void SplashScreen.hide();
      void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    }
    void boot();
    void Network.getStatus().then((s) => setOffline(!s.connected));
    const net = Network.addListener('networkStatusChange', (s) => setOffline(!s.connected));
    const back = NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : void NativeApp.exitApp()));
    const resume = NativeApp.addListener('resume', () => user() && void reloadUser().catch(() => {}));
    // asapgo://ref/CODE and https://asapgo.app/ref/CODE
    const link = NativeApp.addListener('appUrlOpen', ({ url }) => {
      const code = /ref\/([A-Z0-9]+)/i.exec(url)?.[1];
      if (code) nav(`/auth?ref=${code}`);
    });
    const off = onEvent((e, n) => {
      if (e !== 'notification') return;
      notifyUser(`${n.title}: ${n.body}`);
      void localNotify(n.title, n.body);
      void reloadUser().catch(() => {});
    });
    onCleanup(() => { off(); for (const h of [net, back, resume, link]) void h.then((x) => x.remove()); });
  });

  // Route guard by role. The API enforces the same rules server-side.
  createEffect(() => {
    if (!ready()) return;
    const u = user();
    const path = loc.pathname;
    if (!u) { if (path !== '/auth') nav('/auth', { replace: true }); return; }
    const driverArea = path.startsWith('/driver') || path.startsWith('/chat') || path === '/notifications';
    if (u.role === 'DRIVER' && !driverArea) nav('/driver', { replace: true });
    else if (u.role !== 'DRIVER' && (path === '/' || path === '/auth' || path.startsWith('/driver'))) nav('/home', { replace: true });
  });

  createEffect(() => {
    const theme = user()?.customer?.theme ?? 'dark';
    const light = theme === 'light' || (theme === 'system' && matchMedia('(prefers-color-scheme: light)').matches);
    document.documentElement.dataset.theme = light ? 'light' : 'dark';
  });

  createEffect(() => { void loc.pathname; window.scrollTo(0, 0); });

  return (
    <div class="app">
      <Show when={ready()} fallback={<Splash error={bootError()} retry={boot} />}>
        <ErrorBoundary fallback={(e, reset) => (
          <div class="screen"><div class="card mt-200 p-40 text-center"><p>{errorText(e)}</p><button class="btn-red rounded-full px-60 h-80" onClick={reset}>Reload screen</button></div></div>
        )}>
          {props.children}
        </ErrorBoundary>
      </Show>
      <Show when={offline()}><div class="toast" role="alert">You're offline. We'll reconnect automatically.</div></Show>
      <Show when={toast()}><div class="toast" role="status">{toast()}</div></Show>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter root={Shell}>
      <Route path="/" component={() => null} />
      <Route path="/splash" component={() => <Splash />} />
      <Route path="/auth" component={Auth} />
      <Route path="/home" component={Home} />
      <Route path="/services" component={Services} />
      <Route path="/vehicles" component={Vehicles} />
      <Route path="/location" component={Location} />
      <Route path="/datetime" component={DateTime} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/confirmed/:id" component={Confirmed} />
      <Route path="/bookings" component={Bookings} />
      <Route path="/booking/:id" component={BookingDetail} />
      <Route path="/tracking/:id" component={Tracking} />
      <Route path="/updates/:id" component={Updates} />
      <Route path="/messages" component={Messages} />
      <Route path="/chat/:id" component={Chat} />
      <Route path="/offers" component={Offers} />
      <Route path="/review/:id" component={Review} />
      <Route path="/profile" component={Profile} />
      <Route path="/profile/edit" component={EditProfile} />
      <Route path="/profile/addresses" component={Addresses} />
      <Route path="/profile/payments" component={Payments} />
      <Route path="/profile/support" component={Support} />
      <Route path="/profile/about" component={About} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/referral" component={Referral} />
      <Route path="/driver" component={DriverHome} />
      <Route path="/driver/job/:id" component={DriverJob} />
      <Route path="/driver/earnings" component={DriverEarnings} />
      <Route path="/driver/profile" component={DriverProfile} />
    </HashRouter>
  );
}
