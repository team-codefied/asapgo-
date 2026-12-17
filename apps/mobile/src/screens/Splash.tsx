import { Show } from 'solid-js';

export default function Splash(props: { error?: string; retry?: () => void }) {
  return (
    <div class="relative h-[100dvh] overflow-hidden bg-[#08090b] text-white">
      <img src="/img/splash.png" alt="ASAP GO. Your car, our standards." class="absolute inset-0 size-full object-cover" />
      <div class="absolute inset-x-0 top-[82.4%] flex flex-col items-center">
        <Show when={!props.error} fallback={
          <div class="card mx-40 p-30 text-center !bg-black/80">
            <p class="m-0">{props.error}</p>
            <button class="btn-red mt-20 rounded-full px-50 h-72" onClick={props.retry}>Try again</button>
          </div>
        }>
          <div class="spinner" />
          <p class="m-0 mt-32 text-[28px]">Getting things ready...</p>
        </Show>
      </div>
    </div>
  );
}
