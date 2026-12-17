/** Thin wrappers around Capacitor plugins, with web fallbacks. */
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Clipboard } from '@capacitor/clipboard';
import { Share } from '@capacitor/share';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { LocalNotifications } from '@capacitor/local-notifications';

export const isNative = Capacitor.isNativePlatform();

// Android refuses a permission request made while another dialog is open, so ask one at a time.
let asking: Promise<unknown> = Promise.resolve();
function askInTurn<T>(request: () => Promise<T>): Promise<T> {
  const next = asking.then(request, request);
  asking = next.catch(() => {});
  return next;
}

export async function currentPosition() {
  if (isNative) {
    const p = await askInTurn(() => Geolocation.requestPermissions());
    if (p.location !== 'granted' && p.coarseLocation !== 'granted') throw new Error('Location permission was not granted');
  }
  const pos = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 12000 });
  return { lat: pos.coords.latitude, lng: pos.coords.longitude };
}

export async function watchPosition(onMove: (p: { lat: number; lng: number }) => void) {
  // Report the first fix straight away: a parked device may not fire the watcher for a long time.
  onMove(await currentPosition());
  const id = await Geolocation.watchPosition({ enableHighAccuracy: true }, (pos) => {
    if (pos) onMove({ lat: pos.coords.latitude, lng: pos.coords.longitude });
  });
  return () => void Geolocation.clearWatch({ id });
}

/** Returns null if the user cancels. */
export async function pickPhoto(): Promise<Blob | null> {
  if (!isNative) {
    return new Promise((resolve) => {
      const input = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
      input.onchange = () => resolve(input.files?.[0] ?? null);
      input.oncancel = () => resolve(null);
      input.click();
    });
  }
  try {
    const photo = await Camera.getPhoto({ resultType: CameraResultType.Uri, source: CameraSource.Prompt, quality: 75, width: 1600 });
    return await (await fetch(photo.webPath!)).blob();
  } catch (e) {
    if (/cancel/i.test(String(e))) return null;
    throw e;
  }
}

export const copyText = (string: string) => Clipboard.write({ string });

export async function shareText(title: string, text: string, url: string) {
  if ((await Share.canShare()).value) await Share.share({ title, text, url }).catch(() => {});
  else await copyText(`${text} ${url}`);
}

export async function addToCalendar(e: { id: string; title: string; start: Date; minutes: number; location: string }) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const esc = (s: string) => s.replace(/([,;\\])/g, '\\$1');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ASAP GO//EN', 'BEGIN:VEVENT', `UID:${e.id}@asapgo`, `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(new Date(e.start.getTime() + e.minutes * 60000))}`, `SUMMARY:${esc(e.title)}`, `LOCATION:${esc(e.location)}`,
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  if (isNative) {
    const file = await Filesystem.writeFile({ path: `asapgo-${e.id}.ics`, data: ics, directory: Directory.Cache, encoding: Encoding.UTF8 });
    await Share.share({ title: e.title, url: file.uri }).catch(() => {});
  } else {
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'asapgo-booking.ics' });
    a.click();
  }
}

/** Device notification while the app is running. Remote push needs Firebase/APNs credentials. */
export async function localNotify(title: string, body: string) {
  if (!isNative) return;
  if ((await askInTurn(() => LocalNotifications.requestPermissions())).display !== 'granted') return;
  await LocalNotifications.schedule({
    // Immediate status notices: exact alarms would send the user to a system settings page.
    notifications: [{ id: Math.floor(Math.random() * 1e9), title, body, isExactNotification: false }],
   });
}
