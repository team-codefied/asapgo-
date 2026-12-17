/** Sign in / register. No reference mockup exists, so it reuses the design system. */
import { useNavigate, useSearchParams } from '@solidjs/router';
import { createEffect, createSignal, For, Show } from 'solid-js';
import { loginSchema, registerSchema } from '@asapgo/shared';
import { DEMO_PASSWORD } from '@asapgo/shared/demo';
import { signIn } from '../lib/api';
import { errorText } from '../lib/store';
import { Button, Logo, Streaks } from '../components/ui';

export default function Auth() {
  const [params] = useSearchParams<{ ref?: string }>();
  const [register, setRegister] = createSignal(!!params.ref);
  const [form, setForm] = createSignal({ name: '', email: '', phone: '', password: '', referralCode: params.ref ?? '' });
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const nav = useNavigate();

  // A referral link can arrive while this screen is already open.
  createEffect(() => {
    const code = params.ref;
    if (!code) return;
    setRegister(true);
    setForm((f) => ({ ...f, referralCode: code }));
  });

  const submit = async (e?: Event) => {
    e?.preventDefault();
    const data = { ...form(), referralCode: form().referralCode || undefined };
    const parsed = (register() ? registerSchema : loginSchema).safeParse(data);
    if (!parsed.success) return setError(parsed.error.issues[0]!.message);
    setBusy(true);
    setError('');
    try {
      const u = await signIn(register() ? '/auth/register' : '/auth/login', parsed.data);
      nav(u.role === 'DRIVER' ? '/driver' : '/home', { replace: true });
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  const useDemo = (email: string) => {
    setRegister(false);
    // Only fills the fields in: the person still taps Sign in themselves.
    setError('');
    setForm((f) => ({ ...f, email, password: DEMO_PASSWORD }));
  };

  const fields = () => ([
    ['name', 'Full name', 'text', 'name', true], ['email', 'Email', 'email', 'email', false], ['phone', 'Phone', 'tel', 'tel', true],
    ['password', 'Password', 'password', register() ? 'new-password' : 'current-password', false], ['referralCode', 'Referral code (optional)', 'text', 'off', true],
  ] as const).filter((f) => register() || !f[4]);

  return (
    <div class="screen flex flex-col">
      <Streaks />
      {/* The whole sign-in block sits in the middle of the screen, whatever its height. */}
      <div class="my-auto w-full pb-40">
      <div class="flex justify-center"><Logo class="w-320" /></div>
      <h1 class="text-center text-[46px] font-bold mt-40 mb-0">{register() ? 'Create your account' : 'Welcome back'}</h1>
      <p class="text-center text-muted text-[25px] mt-6">{register() ? 'Book a premium car wash at your doorstep' : 'Sign in to manage your bookings'}</p>
      <form class="mt-30 px-12" onSubmit={submit} novalidate>
        <For each={fields()}>
          {([key, label, type, auto]) => (
            <label class="field">
              <span>{label}</span>
              <input type={type} name={key} autocomplete={auto} autocapitalize={key === 'name' ? 'words' : 'off'} value={form()[key]} onInput={(e) => setForm({ ...form(), [key]: e.currentTarget.value })} />
            </label>
          )}
        </For>
        <Show when={error()}><p role="alert" class="text-primary text-[24px] mb-0">{error()}</p></Show>
        <Button type="submit" class="mt-36" busy={busy()}>{register() ? 'Create account' : 'Sign in'}</Button>
      </form>
      <button class="block mx-auto mt-36 bg-transparent border-0 text-[25px]" onClick={() => { setRegister(!register()); setError(''); }}>
        {register() ? 'Already have an account? ' : 'New to ASAP GO? '}<b class="text-primary">{register() ? 'Sign in' : 'Create account'}</b>
      </button>
      <Show when={!register()}>
        <p class="text-center text-muted text-[21px] mt-40 mb-16">Alpha test accounts</p>
        <div class="flex justify-center gap-20">
          <button class="btn-dark h-66 rounded-full px-40" disabled={busy()} onClick={() => useDemo('daniel.carter@asapgo.test')}>Demo customer</button>
          <button class="btn-dark h-66 rounded-full px-40" disabled={busy()} onClick={() => useDemo('david@asapgo.test')}>Demo driver</button>
        </div>
      </Show>
      </div>
    </div>
  );
}
