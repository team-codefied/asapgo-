import { createSignal, For } from 'solid-js';
import { Check, GripVertical, Layers, Percent, Plus, SquarePen, SquarePlus, Tag, Trash2 } from 'lucide-solid';
import { preview } from '../lib/store';
import { addons, services } from '../lib/figma';
import { Kpi, Toggle } from '../lib/ui';

export default function Services() {
  const [picked, setPicked] = createSignal(0);
  const s = () => services[picked()]!;
  // Ticks and radios stay as they are: clicking one only explains why.
  const refuse = (e: Event) => { e.preventDefault(); preview(); };

  return (
    <>
      <div class="flex items-center gap-20">
        <Kpi icon={Layers} tint="red" value="6" label="Total Services" width={302} class="!h-92" />
        <Kpi icon={Tag} tint="green" value="24" label="Service Packages" width={292} class="!h-92" />
        <Kpi icon={SquarePlus} tint="yellow" value="12" label="Add-Ons" width={293} class="!h-92" />
        <Kpi icon={Percent} tint="blue" value="3" label="Active Promotions" width={300} class="!h-92" />
      </div>
      <div class="mt-20 flex items-start gap-18">
        <section class="card w-556 flex-none p-12 pb-12">
          <div class="flex h-52 items-center justify-between px-8"><h2 class="text-[22px]">Service List</h2><button class="red !h-38 !w-182 !rounded-[7px] !px-0 text-[15px]" onClick={preview}><Plus size={18} />Add New Service</button></div>
          <div class="mt-8 flex flex-col gap-9">
            <For each={services}>{(x, i) => (
              <div class={`flex h-98 cursor-pointer items-center gap-12 rounded-[10px] border border-solid bg-white/[.025] px-5 ${picked() === i() ? 'border-primary' : 'border-white/10'}`} onClick={() => setPicked(i())}>
                <img src={`/img/f-svc-${i()}.webp`} alt="" width="125" height="88" class="h-88 w-125 flex-none rounded-[8px]" />
                <span class="min-w-0 flex-1 leading-[22px]">
                  <b class="block text-[17.5px] leading-[24px]">{x.name}</b>
                  <span class="block truncate text-[13.5px]">{x.text}</span>
                  <span class="mt-2 block"><span class="text-[12px]">From </span><b class="text-[22px] text-primary">{x.price}</b></span>
                </span>
                <span class="flex flex-none flex-col items-end gap-10 self-stretch py-9 pr-6">
                  <Toggle label={`${x.name} active`} on onChange={preview} />
                  <span class="mt-auto flex gap-9">
                    <button class="grid size-32 place-items-center rounded-[7px] border border-solid border-white/15 bg-[#15171b]" aria-label={`Edit ${x.name}`} onClick={(e) => { e.stopPropagation(); setPicked(i()); }}><SquarePen size={17} /></button>
                    <button class="grid size-32 place-items-center rounded-[7px] border border-solid border-primary/40 bg-primary/10 text-primary" aria-label={`Delete ${x.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Trash2 size={17} /></button>
                  </span>
                </span>
              </div>
            )}</For>
          </div>
        </section>

        <section class="card w-673 flex-none p-16 pb-18">
          <div class="flex h-48 items-center justify-between"><h2 class="text-[22px]">Edit Service</h2><button class="red !h-38 !w-157 !rounded-[7px] !px-0 text-[15px]" onClick={preview}><Check size={18} />Save Changes</button></div>
          <div class="mt-4 flex gap-18">
            <span class="grid h-164 w-161 flex-none place-items-center overflow-hidden rounded-[10px] bg-black">
              <img src={picked() === 0 ? '/img/f-svc-big.webp' : `/img/f-svc-${picked()}.webp`} alt="" class="h-full w-full object-contain" />
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-end gap-20">
                <label class="flex-1"><span class="mb-8 block text-[14.5px]">Service Name <i class="not-italic text-primary">*</i></span><input class="input w-full !h-40 text-[15px]" readOnly value={s().name} /></label>
                <span class="flex h-40 items-center gap-14 text-[15px]">Active<Toggle label="Active" on onChange={preview} /></span>
              </div>
              <label class="mt-14 block"><span class="mb-8 block text-[14.5px]">Short Description</span><textarea class="input w-full !h-80 text-[15px]" readOnly value={s().text} /></label>
            </div>
          </div>
          <h2 class="mt-26 text-[19px]">Pricing & Packages</h2>
          <div class="mt-12 rounded-[10px] bg-white/[.03] px-6">
            <div class="grid h-42 grid-cols-[44px_176px_124px_126px_96px_1fr] items-center text-[13.5px] font-semibold"><span /><span>Package / Variant</span><span>Duration</span><span>Price</span><span>Default</span></div>
            <For each={s().packages}>{([name, time, price], i) => (
              <div class="grid h-43 grid-cols-[44px_176px_124px_126px_96px_1fr] items-center border-t border-white/8 text-[15px]">
                <GripVertical size={17} class="ml-12 text-white/50" /><span>{name}</span><span>{time}</span>
                <span class="w-86 rounded-[6px] bg-white/[.05] px-12 py-5">{price}</span>
                <span class="ml-14"><input aria-label={`Make ${name} the default`} type="radio" class="size-20 cursor-pointer appearance-none rounded-full border-2 border-solid border-white/55 bg-transparent checked:border-white checked:bg-primary checked:shadow-[inset_0_0_0_3px_#15171b]" checked={i() === 0} onClick={refuse} /></span>
                <span class="flex justify-end gap-9 pr-10">
                  <button class="grid size-30 place-items-center rounded-[7px] border border-solid border-white/15 bg-[#15171b]" aria-label={`Edit ${name}`} onClick={preview}><SquarePen size={16} /></button>
                  <button class="grid size-30 place-items-center rounded-[7px] border border-solid border-primary/40 bg-primary/10 text-primary" aria-label={`Delete ${name}`} onClick={preview}><Trash2 size={16} /></button>
                </span>
              </div>
            )}</For>
          </div>
          <button class="ghost mt-14 !h-38 !px-26 text-[15px]" onClick={preview}><Plus size={16} />Add Package</button>
          <h2 class="mt-32 text-[19px]">Add-On Services <span class="font-normal">(Optional)</span></h2>
          <div class="mt-14 grid grid-cols-2 gap-27">
            <For each={[addons.slice(0, 3), addons.slice(3)]}>{(col) => (
              <div class="rounded-[10px] bg-white/[.03]">
                <For each={col}>{([name, price], i) => (
                  <label class={`flex h-43 cursor-pointer items-center gap-12 px-5 ${i() ? 'border-t border-white/8' : ''}`}>
                    <input type="checkbox" class="size-22 accent-[#f60613]" checked onClick={refuse} />
                    <span class="flex-1 text-[15px]">{name}</span><b class="text-[15px]">{price}</b>
                  </label>
                )}</For>
              </div>
            )}</For>
          </div>
        </section>
      </div>
    </>
  );
}
