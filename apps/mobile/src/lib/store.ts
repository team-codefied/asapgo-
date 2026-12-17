import { createSignal } from 'solid-js';
import { createStore } from 'solid-js/store';
import { londonDate } from '@asapgo/shared';

export const [toast, setToast] = createSignal('');
let timer: ReturnType<typeof setTimeout>;
export function notifyUser(message: string) {
  setToast(message);
  clearTimeout(timer);
  timer = setTimeout(() => setToast(''), 3500);
}
export const errorText = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

export const newKey = () => `${Date.now().toString(36)}-${crypto.getRandomValues(new Uint32Array(2)).join('')}`;

/** The booking being built across screens. */
export type Draft = { serviceId: string; addonIds: string[]; vehicleId: string; addressId: string; date: string; startMin: number | null; promoCode: string };
const empty = (): Draft => ({ serviceId: '', addonIds: [], vehicleId: '', addressId: '', date: londonDate(new Date()), startMin: null, promoCode: '' });
const saved = () => { try { return { ...empty(), ...JSON.parse(sessionStorage.getItem('asapgo.draft') ?? '{}') }; } catch { return empty(); } };
export const [draft, setDraftStore] = createStore<Draft>(saved());
export function setDraft(patch: Partial<Draft>) {
  setDraftStore(patch);
  sessionStorage.setItem('asapgo.draft', JSON.stringify(draft));
}
export const resetDraft = (patch: Partial<Draft> = {}) => setDraft({ ...empty(), promoCode: draft.promoCode, ...patch });
