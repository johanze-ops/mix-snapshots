// Lists channels whose Utility row is off LUNA's defaults (session snaptest); --fix puts them back.
import { Luna } from '@uaudio/luna-builder-sdk';
globalThis.Luna = Luna; await import('../../logic.js'); const M = globalThis.MixLogic;
const luna = await Luna.connect(); const s = await luna.session();
if (s.name.value !== 'snaptest') { console.log('not snaptest: stopping'); process.exit(1); }
const fix = process.argv.includes('--fix');
console.log('selected:', JSON.stringify(s.context.selectionTracks.value));
const DEF = { input_trim_link: 1, input_trim_left: 0.7818182110786438, input_trim_right: 0.7818182110786438, input_trim_mono: 0.7818182110786438, sidechain_input_trim: 0.7818182110786438, input_trim_invert_left: 0, input_trim_invert_right: 0, input_trim_invert_mono: 0, latency_offset: 0, mix_to_mono: 0 };
const off = [];
for (const ch of M.channels(s)) {
  await ch.controls.load();
  for (const c of ch.controls.items) {
    const k = c.controlType.value;
    if (k in DEF && Math.abs(c.normalized.value - DEF[k]) > 1e-6) off.push({ ch, c, k, v: c.normalized.value, real: c.real.value });
  }
}
for (const o of off) console.log(`${o.ch.name.value} ${o.k} norm ${o.v} real ${o.real}`);
if (fix && off.length) {
  await M.withoutSelection(s, () => s.transaction('Desk test: reset utility rows', async () => {
    for (const o of off.filter((o) => o.k === 'input_trim_link')) await o.c.normalized.set(1);
    await new Promise((r) => setTimeout(r, 400));
    for (const o of off.filter((o) => o.k !== 'input_trim_link')) await o.c.normalized.set(DEF[o.k]);
  }));
  console.log('reset', off.length);
}
process.exit(0);
