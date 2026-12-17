import { createSignal } from 'solid-js';
import { HttpError, request } from './local';
import type { User } from './types';

export { HttpError };
export const [user, setUser] = createSignal<User | null>(null);

/* Nothing changes in the static alpha, so there is never anything to push to open screens. */
export const onEvent = (_handler: (event: string, payload: any) => void) => () => {};

export const api = <T = any>(path: string, body?: unknown, method = body === undefined ? 'GET' : 'POST') => request<T>(method, path, body);

export async function reloadUser() { setUser(await api<User>('/me')); }

export async function restoreSession() {
  try { await reloadUser(); return true; } catch { return false; }
}

export async function signIn(path: '/auth/login' | '/auth/register', body: unknown) {
  const signedIn = await api<User>(path, body);
  setUser(signedIn);
  return signedIn;
}

export async function signOut() {
  await api('/auth/logout', {});
  setUser(null);
}

/** Photos stay on the phone, shrunk so that they fit in app storage. */
export async function upload(blob: Blob): Promise<string> {
  const image = await createImageBitmap(blob).catch(() => null);
  if (!image) throw new HttpError(415, 'Only JPEG, PNG or WebP images are allowed');
  const scale = Math.min(1, 900 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.7);
}
