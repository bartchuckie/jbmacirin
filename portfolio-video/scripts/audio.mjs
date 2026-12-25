// Synthesizes the soundtrack and every sound effect into public/audio.
// All of it is generated here, so there is nothing to license. Run: node scripts/audio.mjs
import { writeFileSync } from 'node:fs';

const SR = 44100;
const BAR = 2; // seconds, 120 BPM. One bar is 60 frames at 30 fps.
const BARS = 45;
const TAU = Math.PI * 2;
let seed = 11;
const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const noise = () => rnd() * 2 - 1;
const hz = midi => 440 * 2 ** ((midi - 69) / 12);
const buffer = seconds => [new Float32Array(Math.ceil(seconds * SR)), new Float32Array(Math.ceil(seconds * SR))];

// Adds a mono voice to a stereo buffer with equal-power panning.
function add(out, at, seconds, gain, pan, voice) {
  const start = Math.round(at * SR);
  const left = Math.cos((pan + 1) * Math.PI / 4) * gain;
  const right = Math.sin((pan + 1) * Math.PI / 4) * gain;
  const n = Math.min(Math.round(seconds * SR), out[0].length - start);
  for (let i = 0; i < n; i++) {
    const s = voice(i / SR, i);
    out[0][start + i] += s * left;
    out[1][start + i] += s * right;
  }
}
// State-variable filter: returns [low, band, high].
function svf() {
  let low = 0, band = 0;
  return (x, cutoff, q = .8) => {
    const f = 2 * Math.sin(Math.PI * Math.min(cutoff, 7000) / SR);
    let high = 0;
    for (let k = 0; k < 2; k++) {
      low += f * .5 * band;
      high = x - low - q * band;
      band += f * .5 * high;
    }
    return [low, band, high];
  };
}
function reverb(input, size = .84, damp = .35) {
  const out = [new Float32Array(input[0].length), new Float32Array(input[0].length)];
  [0, 1].forEach(ch => {
    const combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617].map(n => ({ b: new Float32Array(n + ch * 23), i: 0, z: 0 }));
    const passes = [556, 441, 341, 225].map(n => ({ b: new Float32Array(n + ch * 23), i: 0 }));
    for (let i = 0; i < input[0].length; i++) {
      const x = (input[0][i] + input[1][i]) * .03;
      let y = 0;
      for (const c of combs) {
        const v = c.b[c.i];
        c.z = v * (1 - damp) + c.z * damp;
        c.b[c.i] = x + c.z * size;
        c.i = (c.i + 1) % c.b.length;
        y += v;
      }
      for (const p of passes) {
        const v = p.b[p.i];
        p.b[p.i] = y + v * .5;
        p.i = (p.i + 1) % p.b.length;
        y = v - y;
      }
      out[ch][i] = y;
    }
  });
  return out;
}
function save(name, out, peak) {
  let max = 0;
  for (const ch of out) for (const s of ch) max = Math.max(max, Math.abs(s));
  const n = out[0].length;
  const wav = Buffer.alloc(44 + n * 4);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 4, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (const ch of [0, 1])
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[ch][i] / max * peak)) * 32767), 44 + i * 4 + ch * 2);
  writeFileSync('public/audio/' + name + '.wav', wav);
}

// ---------- Music ----------
const chords = [
  { root: 38, pad: [54, 57, 61, 64], arp: [74, 78, 81, 85, 88] }, // Dmaj9
  { root: 35, pad: [54, 57, 59, 62], arp: [74, 78, 81, 83, 86] }, // Bm7
  { root: 31, pad: [55, 59, 62, 66], arp: [74, 79, 83, 86, 90] }, // Gmaj7
  { root: 33, pad: [52, 57, 61, 64], arp: [73, 76, 81, 83, 88] }, // A add9
];
const chord = bar => chords[bar % 4];
const within = (bar, ...ranges) => ranges.some(([a, b]) => bar >= a && bar < b);
// Sections follow the scenes: 0 intro, 4 services, 8 automation, 14 Zapier, 18 BuildSkill,
// 22 data, 27 IT, 30 tools, 33 experience, 37 certificates, 40 close.
const kickAt = bar => within(bar, [4, 22], [24, 40]);

const music = buffer(BARS * BAR);
const ducked = buffer(BARS * BAR);
const wet = buffer(BARS * BAR);
const drums = buffer(BARS * BAR);

for (let bar = 0; bar < BARS; bar++) {
  const at = bar * BAR;
  const c = chord(bar);
  const last = bar === BARS - 1;

  // Pad: detuned saws through a slow low-pass.
  c.pad.forEach((note, k) => [-1, 1].forEach(side => {
    const f = hz(note) * (1 + side * .0025);
    const filter = svf();
    let p = rnd();
    const open = 700 + 700 * Math.min(1, bar / 8) + (within(bar, [30, 40]) ? 350 : 0);
    add(ducked, at, BAR + .5, .055, side * .6, t => {
      p = (p + f / SR) % 1;
      const env = Math.min(1, t / .25) * Math.min(1, (BAR + .5 - t) / .5);
      return filter(p * 2 - 1, open + 160 * Math.sin(t * 1.5 + k), 1.1)[0] * env;
    });
  }));

  // Bass: long notes at the edges, an off-beat pulse in the middle.
  const bass = (t0, length, gain) => {
    const f = hz(c.root);
    add(ducked, t0, length, gain, 0, t =>
      (Math.sin(TAU * f * t) + .6 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 5) + .12 * Math.sin(TAU * 3 * f * t) * Math.exp(-t * 9))
      * Math.min(1, t / .008) * Math.min(1, (length - t) / .05));
  };
  if (bar < 4 || bar >= 40 || within(bar, [22, 24])) bass(at, BAR, bar < 1 ? .05 : .09);
  else [.25, .75, 1.25, 1.5, 1.75].forEach(b => bass(at + b, .22, .2));

  // Pluck: a repeating arpeggio, thinned out in the quiet sections.
  const pattern = [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 4, 3, 1, 3, 2, 4];
  const thin = bar < 4 || bar >= 40;
  pattern.forEach((step, i) => {
    if (bar < 1 || last || (thin && i % 4 !== 0 && i % 8 !== 6)) return;
    const f = hz(c.arp[step] - (thin ? 0 : 12 * (i % 5 === 3)));
    const accent = i % 4 === 0 ? 1 : .62;
    const voice = t => (Math.sin(TAU * f * t + 1.6 * Math.exp(-t * 18) * Math.sin(TAU * 2 * f * t))) * Math.exp(-t * 8) * Math.min(1, t / .002);
    const gain = accent * (thin ? .085 : within(bar, [22, 24]) ? .085 : .062);
    // Dotted-eighth echoes, alternating sides.
    for (let e = 0; e < 4; e++) {
      const pan = e ? (e % 2 ? -.7 : .7) : (i % 2 ? .25 : -.25);
      add(music, at + i * .125 + e * .375, .6, gain * .42 ** e, pan, voice);
      add(wet, at + i * .125 + e * .375, .6, gain * .42 ** e * .8, pan, voice);
    }
  });

  // Bell melody lifts the BuildSkill, tools, experience and certificate sections.
  const melody = [[[0, 81], [.75, 78], [1.25, 76]], [[0, 78], [.75, 74], [1.5, 76]], [[0, 83], [.75, 81], [1.25, 78]], [[0, 76], [1, 81]]];
  if (within(bar, [14, 22], [30, 40])) melody[bar % 4].forEach(([b, note]) => {
    const f = hz(note);
    const voice = t => (Math.sin(TAU * f * t) + .3 * Math.sin(TAU * 3.01 * f * t) * Math.exp(-t * 9)) * Math.exp(-t * 3) * Math.min(1, t / .004);
    add(music, at + b, 1.4, .075, .15, voice);
    add(wet, at + b, 1.4, .12, -.15, voice);
  });
  if (last) [50, 62, 69, 74, 78, 81].forEach((note, k) => {
    const voice = t => Math.sin(TAU * hz(note) * t + .8 * Math.exp(-t * 6) * Math.sin(TAU * 2 * hz(note) * t)) * Math.exp(-t * 1.7) * Math.min(1, t / .004);
    add(music, at + k * .03, 1.8, .075, k % 2 ? .3 : -.3, voice);
    add(wet, at + k * .03, 1.8, .1, 0, voice);
  });

  // Drums
  if (kickAt(bar)) for (let b = 0; b < 4; b++) add(drums, at + b * .5, .3, .42, 0, t =>
    Math.sin(TAU * (46 * t + 5.2 * (1 - Math.exp(-t * 32)))) * Math.exp(-t * 11) + noise() * Math.exp(-t * 500) * .15);
  if (within(bar, [8, 22], [24, 40])) [.5, 1.5].forEach(b => {
    const filter = svf();
    add(drums, at + b, .22, .36, .05, t => filter(noise(), 1700, .7)[1] * (Math.exp(-t * 24) + .5 * (t % .011 < .004) * Math.exp(-t * 90)));
    const room = svf();
    add(wet, at + b, .2, .12, .05, t => room(noise(), 1700, .7)[1] * Math.exp(-t * 24));
  });
  if (kickAt(bar)) for (let i = 0; i < 16; i++) {
    const off = i % 4 === 2;
    if (!off && bar < 8) continue;
    const filter = svf();
    add(drums, at + i * .125 + (i % 2) * .008, .09, off ? .2 : .08 + rnd() * .03, i % 2 ? .35 : -.2, t => filter(noise(), 6800, .9)[2] * Math.exp(-t * (off ? 45 : 85)));
  }
}
// Risers into the main section changes, and a soft low hit where they land.
for (const bar of [4, 8, 24, 30, 40]) {
  const filter = svf();
  add(wet, bar * BAR - 2, 2, .1, 0, t => filter(noise(), 300 + 5500 * (t / 2) ** 2, .5)[1] * (t / 2) ** 2);
}
for (const bar of [1, 4, 8, 24, 40]) add(music, bar * BAR, 1.6, .26, 0, t => Math.sin(TAU * (37 * t + 3 * (1 - Math.exp(-t * 14)))) * Math.exp(-t * 3.2));

const room = reverb(wet);
const mix = buffer(BARS * BAR);
for (let i = 0; i < mix[0].length; i++) {
  const t = i / SR;
  const duck = kickAt(Math.floor(t / BAR)) ? 1 - .5 * Math.exp(-(t % .5) * 9) : 1;
  const fade = Math.min(1, t / .05) * Math.min(1, (BARS * BAR - t) / .7);
  for (const ch of [0, 1]) mix[ch][i] = Math.tanh((music[ch][i] + ducked[ch][i] * duck + drums[ch][i] + room[ch][i] * 1.1) * 1.5) * fade;
}
save('music', mix, .85);

// ---------- Sound effects, tuned to D major ----------
const sfx = (name, seconds, peak, build, space = .5) => {
  const dry = buffer(seconds);
  build(dry);
  const tail = reverb(dry, .7);
  for (const ch of [0, 1]) for (let i = 0; i < dry[ch].length; i++)
    dry[ch][i] = (dry[ch][i] + tail[ch][i] * space * 3) * Math.min(1, (dry[ch].length - i) / (SR * .05));
  save(name, dry, peak);
};
const ping = (out, at, note, gain, decay, pan = 0) => add(out, at, 1, gain, pan, t =>
  (Math.sin(TAU * hz(note) * t) + .25 * Math.sin(TAU * 2 * hz(note) * t) * Math.exp(-t * 20)) * Math.exp(-t * decay) * Math.min(1, t / .002));

[74, 76, 78, 81, 86].forEach((note, i) => sfx('pop-' + (i + 1), .5, .7, out => {
  add(out, 0, .3, .8, 0, t => Math.sin(TAU * (hz(note) * t - 6 * Math.exp(-t * 60))) * Math.exp(-t * 20));
  ping(out, 0, note + 12, .15, 14);
}));
sfx('tick', .12, .6, out => {
  const filter = svf();
  add(out, 0, .05, 1, 0, t => (filter(noise(), 4200, .3)[1] + .5 * Math.sin(TAU * 2350 * t)) * Math.exp(-t * 190));
}, .15);
sfx('click', .25, .8, out => [0, .075].forEach((at, i) => {
  const filter = svf();
  add(out, at, .05, i ? .6 : 1, 0, t => (filter(noise(), 2600, .4)[1] * 1.4 + Math.sin(TAU * 420 * t) * .5) * Math.exp(-t * 150));
}), .15);
sfx('chime', 1.4, .7, out => [[0, 78], [.09, 81], [.18, 86]].forEach(([at, note]) => ping(out, at, note, .5, 4.5, at * 3 - .3)), .8);
sfx('alert', .7, .7, out => [[0, 73], [.13, 68]].forEach(([at, note]) => add(out, at, .3, .5, 0, t =>
  (Math.sin(TAU * hz(note) * t) + .3 * Math.sin(TAU * 3 * hz(note) * t)) * Math.exp(-t * 11) * Math.min(1, t / .003))));
sfx('whoosh', .8, .7, out => {
  const filter = svf();
  add(out, 0, .7, 1, 0, t => filter(noise(), 350 + 2600 * Math.sin(Math.PI * t / .7) ** 2, .5)[1] * Math.sin(Math.PI * t / .7) ** 2);
});
// Many tiny dots closing over the frame.
sfx('dissolve', .9, .65, out => {
  const filter = svf();
  add(out, 0, .6, .5, 0, t => filter(noise(), 500 + 5000 * (t / .6), .6)[1] * (t / .6) * Math.min(1, (.6 - t) / .08));
  for (let i = 0; i < 90; i++) {
    const f = 1800 + rnd() * 3600;
    add(out, Math.sqrt(rnd()) * .5, .03, .16, noise(), t => Math.sin(TAU * f * t) * Math.exp(-t * 220));
  }
});
// The portrait assembling: grains gather, then settle on the tonic.
sfx('assemble', 3, .7, out => {
  for (let i = 0; i < 420; i++) {
    const at = rnd() ** .6 * 1.9;
    const note = [74, 78, 81, 86, 88, 90, 93][Math.floor(rnd() * 7)] + 12;
    add(out, at, .07, .05 + .08 * at / 1.9, noise(), t => Math.sin(TAU * hz(note) * t) * Math.exp(-t * 90));
  }
  [62, 69, 74, 78].forEach((note, i) => ping(out, 2, note, .22, 4, i / 3 - .5));
}, .9);
// The portrait dots pouring into a new icon.
sfx('pour', 1, .6, out => {
  for (let i = 0; i < 150; i++) {
    const at = rnd() * .5;
    const note = [74, 76, 78, 81, 86, 88][Math.floor(at * 12)] + 12;
    add(out, at, .05, .12, noise(), t => Math.sin(TAU * hz(note) * t) * Math.exp(-t * 110));
  }
  const filter = svf();
  add(out, 0, .55, .3, 0, t => filter(noise(), 600 + 1800 * t, .5)[1] * Math.sin(Math.PI * t / .55) ** 2);
}, .7);
console.log('Audio written to public/audio');
