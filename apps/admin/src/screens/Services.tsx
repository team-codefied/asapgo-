import { createSignal, For, Show } from 'solid-js';
import { Check, Layers, Pencil, Percent, Plus, SquarePlus, Tag, Trash2 } from 'lucide-solid';
import { data, money, preview } from '../lib/store';
import { Panel, Stat, Toggle } from '../lib/ui';

export default function Services() {
  const [picked, setPicked] = createSignal(data.services[0]!.id);
  const selected = () => data.services.find((s) => s.id === picked());
  const allAddons = () => [...new Map(data.services.flatMap((s) => s.addons).map((a) => [a.id, a])).values()];
  const packages = () => data.services.reduce((n, s) => n + s.packages.length, 0);
  // Ticks and radios stay as they are: clicking one only explains why.
  const refuse = (e: Event) => { e.preventDefault(); preview(); };

  return (
    <>
      <div class="flex gap-18">
        <Stat icon={Layers} tint="red" value={data.services.length} label="Total Services" />
        <Stat icon={Tag} tint="green" value={packages()} label="Service Packages" />
        <Stat icon={SquarePlus} tint="yellow" value={allAddons().length} label="Add-Ons" />
        <Stat icon={Percent} tint="blue" value={data.promos.filter((p) => p.active).length} label="Active Promotions" />
      </div>
      <div class="mt-20 grid grid-cols-[1fr_1.2fr] items-start gap-18">
        <Panel title="Service List" right={<button class="red" onClick={preview}><Plus size={16} />Add New Service</button>}>
          <div class="flex flex-col gap-10">
            <For each={data.services}>{(s) => (
              <div class={`flex cursor-pointer items-center gap-16 rounded-[10px] border border-solid p-8 ${picked() === s.id ? 'border-primary bg-primary/8' : 'border-white/8'}`} onClick={() => setPicked(s.id)}>
                <img src={s.imageUrl} alt="" class="h-84 w-120 rounded-[8px] object-cover" />
                <span class="min-w-0 flex-1"><b class="block text-[15px]">{s.name}</b><span class="block truncate text-white/70">{s.description}</span><span class="text-[12px]">From </span><b class="text-[17px] text-primary">{money(Math.min(...s.packages.map((p) => p.pricePence)))}</b></span>
                <span class="flex flex-col items-end gap-14">
                  <Toggle label={`${s.name} active`} on={s.active} onChange={preview} />
                  <span class="flex gap-8">
                    <button class="icon" aria-label={`Edit ${s.name}`} onClick={() => setPicked(s.id)}><Pencil size={14} /></button>
                    <button class="icon !text-primary" aria-label={`Delete ${s.name}`} onClick={(e) => { e.stopPropagation(); preview(); }}><Trash2 size={14} /></button>
                  </span>
                </span>
              </div>
            )}</For>
          </div>
        </Panel>

        <Show when={selected()}>{(s) => (
          <Panel title="Edit Service" right={<button class="red" onClick={preview}><Check size={16} />Save Changes</button>}>
            <div class="flex gap-20">
              <img src={s().imageUrl} alt="" class="size-165 rounded-[10px] object-cover" />
              <div class="flex-1">
                <div class="flex items-end gap-20">
                  <label class="flex-1"><span class="mb-4 block">Service Name</span><input class="input w-full" readOnly value={s().name} /></label>
                  <span class="flex h-36 items-center gap-10">Active<Toggle label="Active" on={s().active} onChange={preview} /></span>
                </div>
                <label class="mt-10 block"><span class="mb-4 block">Short Description</span><textarea class="input w-full" readOnly value={s().description} /></label>
              </div>
            </div>
            <h2 class="mt-20">Pricing & Packages</h2>
            <table class="table mt-8">
              <thead><tr><th>Package / Variant</th><th>Duration (mins)</th><th>Price (£)</th><th>Default</th><th /></tr></thead>
              <tbody>
                <For each={s().packages}>{(p) => (
                  <tr>
                    <td><input aria-label="Package name" class="input !h-30 w-170" readOnly value={p.name} /></td>
                    <td><input aria-label="Duration" class="input !h-30 w-80" readOnly value={p.durationMin} /></td>
                    <td><input aria-label="Price" class="input !h-30 w-90" readOnly value={(p.pricePence / 100).toFixed(2)} /></td>
                    <td><input aria-label={`Make ${p.name} the default`} type="radio" class="size-18 accent-[#f60613]" checked={p.isDefault} onClick={refuse} /></td>
                    <td><button class="icon !text-primary" aria-label={`Delete ${p.name}`} onClick={preview}><Trash2 size={14} /></button></td>
                  </tr>
                )}</For>
              </tbody>
            </table>
            <button class="ghost mt-12" onClick={preview}><Plus size={15} />Add Package</button>
            <h2 class="mt-20">Add-On Services <span class="font-normal text-white/70">(Optional)</span></h2>
            <div class="mt-10 grid grid-cols-2 gap-x-20">
              <For each={allAddons()}>{(a) => (
                <label class="flex cursor-pointer items-center gap-12 border-b border-white/8 py-10">
                  <input type="checkbox" class="size-20 accent-[#f60613]" checked={s().addons.some((x) => x.id === a.id)} onClick={refuse} />
                  <span class="flex-1">{a.name}</span><b>+{money(a.pricePence)}</b>
                </label>
              )}</For>
            </div>
          </Panel>
        )}</Show>
      </div>
    </>
  );
}
