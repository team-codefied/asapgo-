import { A, useNavigate } from '@solidjs/router';
import { For, Show, onMount, type Component } from 'solid-js';
import { Dynamic } from 'solid-js/web';
import { Bell, Bookmark, CalendarCheck, CalendarPlus, Camera, ChevronRight, CircleHelp, CreditCard, Gift, Globe, Info, LogOut, Monitor, Moon, Star, Sun, Wrench } from 'lucide-solid';
import { money } from '@asapgo/shared';
import { api, reloadUser, signOut, upload, user } from '../lib/api';
import { pickPhoto } from '../lib/native';
import { errorText, notifyUser } from '../lib/store';
import { Avatar, Header, TabBar } from '../components/ui';

export const APP_VERSION = '0.1.0';

export async function savePrefs(patch: Record<string, unknown>) {
  try { await api('/me', patch, 'PATCH'); await reloadUser(); } catch (e) { notifyUser(errorText(e)); }
}
export async function changeAvatar() {
  try {
    const blob = await pickPhoto();
    if (blob) await savePrefs({ avatarUrl: await upload(blob) });
  } catch (e) { notifyUser(errorText(e)); }
}

export default function Profile() {
  const nav = useNavigate();
  onMount(() => void reloadUser().catch(() => {}));
  const c = () => user()!.customer!;
  const Item = (p: { icon: Component<any>; title: string; sub: string; href: string }) => (
    <A href={p.href} class="card flex h-96 items-center gap-32 px-30 text-fg no-underline !rounded-[24px]">
      <Dynamic component={p.icon} class="size-44 flex-none" stroke-width={1.8} />
      <span class="flex-1"><b class="block text-[27px]">{p.title}</b><span class="block text-[21px] text-muted">{p.sub}</span></span>
      <ChevronRight class="size-36" />
    </A>
  );
  const stats = () => [
    [CalendarCheck, String(c().stats.bookings), 'Total Bookings'],
    [Star, c().stats.averageRating?.toFixed(1) ?? '—', 'Average Rating'],
    [Gift, money(c().stats.rewardsPence, false), 'Referral Rewards'],
  ] as const;

  return (
    <Show when={user()?.customer}>
      <div class="screen has-tabs">
        <Header title="Profile & Settings" subtitle="Manage your account, preferences, and app settings" right={
          <button class="round-btn relative size-70" aria-label="Notifications" onClick={() => nav('/notifications')}>
            <Bell class="size-36" /><Show when={c().unreadNotifications}><i class="absolute right-4 top-4 size-18 rounded-full bg-primary" /></Show>
          </button>
        } />
        <div class="card -mx-12 mt-16 overflow-hidden">
          <div class="flex h-173 items-center gap-26 px-20">
            <button class="relative flex-none border-0 bg-transparent p-0" aria-label="Change photo" onClick={changeAvatar}>
              <Avatar src={user()!.avatarUrl} name={user()!.name} class="size-146" />
              <span class="absolute -right-2 bottom-2 grid size-44 place-items-center rounded-full bg-primary text-white"><Camera class="size-24" /></span>
            </button>
            <div class="min-w-0 flex-1">
              <b class="block truncate text-[32px]">{user()!.name}</b>
              <span class="block truncate text-[23px] text-muted">{user()!.email}</span>
              <span class="block text-[23px] text-muted">{user()!.phone}</span>
            </div>
            <button class="btn-outline-red absolute right-32 flex h-50 items-center gap-10 rounded-full px-22 text-[21px]" onClick={() => nav('/profile/edit')}><Wrench class="size-26" />Edit Profile</button>
          </div>
          <div class="grid h-168 grid-cols-3 items-center border-t border-line">
            <For each={stats()}>
              {([Icon, value, label], i) => (
                <div class={`flex h-124 flex-col items-center justify-center ${i() ? 'border-l border-line' : ''}`}>
                  <Icon class="size-46 text-primary" /><b class="mt-8 text-[33px] leading-[40px]">{value}</b><span class="text-[21px]">{label}</span>
                </div>
              )}
            </For>
          </div>
        </div>

        <div class="-mx-12 mt-18">
          <Item icon={CalendarPlus} title="My Bookings" sub="View your past and upcoming services" href="/bookings" />
          <Item icon={CreditCard} title="Payment Methods" sub="Manage cards and your payments" href="/profile/payments" />
          <Item icon={Bookmark} title="Saved Addresses" sub="Home, work, and other locations" href="/profile/addresses" />
          <label class="card flex h-96 items-center gap-32 px-30 !rounded-[24px]">
            <Bell class="size-44 flex-none" stroke-width={1.8} />
            <span class="flex-1"><b class="block text-[27px]">Notifications</b><span class="block text-[21px] text-muted">Manage alerts and updates</span></span>
            <input type="checkbox" class="peer sr-only" checked={c().notificationsEnabled} onChange={(e) => savePrefs({ notificationsEnabled: e.currentTarget.checked })} />
            <span class={`relative h-48 w-80 rounded-full ${c().notificationsEnabled ? 'bg-primary' : 'bg-line'}`}><i class={`absolute top-5 size-38 rounded-full bg-white transition-all ${c().notificationsEnabled ? 'left-37' : 'left-5'}`} /></span>
          </label>
          <label class="card flex h-81 items-center gap-32 px-30 !rounded-[24px]">
            <Globe class="size-44 flex-none" stroke-width={1.8} /><b class="flex-1 text-[27px]">Language</b>
            <select class="appearance-none text-right text-[22px]" aria-label="Language" onChange={(e) => savePrefs({ language: e.currentTarget.value })}>
              <option value="en-GB" selected={c().language === 'en-GB'}>English (UK)</option>
              <option value="en-US" selected={c().language === 'en-US'}>English (US)</option>
            </select>
            <ChevronRight class="size-36" />
          </label>
          <div class="card flex h-82 items-center gap-32 pl-30 pr-20 !rounded-[24px]">
            <Moon class="size-44 flex-none" stroke-width={1.8} /><b class="flex-1 text-[27px]">App Theme</b>
            <For each={[['dark', 'Dark', Moon], ['light', 'Light', Sun], ['system', 'System', Monitor]] as const}>
              {([id, label, icon]) => (
                <button class={`-ml-20 flex h-54 items-center gap-8 rounded-full px-20 text-[20px] ${c().theme === id ? 'btn-red' : 'btn-dark'}`} aria-pressed={c().theme === id} onClick={() => savePrefs({ theme: id })}>
                  <Dynamic component={icon} class="size-28" />{label}
                </button>
              )}
            </For>
          </div>
        </div>
        <div class="-mx-12 mt-14">
          <Item icon={CircleHelp} title="Help & Support" sub="FAQs, chat, or contact us" href="/profile/support" />
          <Item icon={Info} title="About ASAP GO" sub={`App version ${APP_VERSION}`} href="/profile/about" />
        </div>
        <button class="card -mx-12 mt-18 flex h-92 w-[calc(100%+0.24rem)] items-center gap-32 px-30 text-[27px] font-semibold text-primary !rounded-[24px]" onClick={() => confirm('Log out of ASAP GO?') && signOut()}>
          <LogOut class="size-44" />Log Out
        </button>
        <TabBar active="/profile" variant="offers" />
      </div>
    </Show>
  );
}
