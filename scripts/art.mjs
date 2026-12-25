// The banner and the product cards. Run: node scripts/art.mjs
import { writeFileSync } from 'node:fs';
import { Svg, rect, circle, line, theme, nigeria, width, n } from './lib.mjs';

export function hero(narrow, frame) {
  const W = narrow ? 400 : 880, H = narrow ? 520 : 350, bg = '#0d1f35';
  const s = new Svg(W, H, 'Bilyaminu Bawan Allah. Founder, HalalNumeriQ. Building AI and data tools. GitHub Certified. Sokoto, Nigeria.', frame);
  s.add(rect(0.5, 0.5, W - 1, H - 1, 14, bg, 'stroke="#24405f"'));
  // Nigeria as survey points; a wave of checks runs out from Sokoto
  const mw = narrow ? 318 : 350, mx = narrow ? 41 : 496, my = narrow ? 222 : 36, r = mw / 118;
  const [sx, sy] = nigeria.sokoto.map((v, i) => v * mw + (i ? my : mx));
  const rings = {}, flags = [];
  nigeria.dots.forEach(([a, b], i) => {
    const x = a * mw + mx, y = b * mw + my, d = Math.hypot(x - sx, y - sy) / mw;
    if (d < 0.03 || (x < sx && Math.abs(y - sy) < 17 && x > sx - 74)) return; // room for the label
    if (i % 53 === 17) flags.push([x, y, d]); else (rings[Math.round(d * 22)] ??= []).push([x, y]);
  });
  const dots = (list, fill) => `<path fill="${fill}" d="${list.map(([x, y]) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`).join('')}"/>`;
  s.anim('wave', 6, [[0, { o: 0 }], [5, { o: 1 }], [26, { o: 0 }], [100, { o: 0 }]]);
  s.anim('flag', 6, [[0, { o: 0 }], [4, { o: 1 }], [40, { o: 1 }], [50, { o: 0 }], [100, { o: 0 }]]);
  s.anim('ping', 3, [[0, { o: 0.9, sx: 0.3, sy: 0.3 }], [80, { o: 0, sx: 1, sy: 1 }], [100, { o: 0, sx: 1, sy: 1 }]]);
  s.add(dots([...Object.values(rings).flat(), ...flags], '#31557c'));
  for (const [k, list] of Object.entries(rings)) s.add(s.play('wave', dots(list, '#4fd1c0'), { delay: k / 22 * 3, rest: 0 }));
  for (const [x, y, d] of flags) s.add(s.play('flag', circle(x, y, r * 1.5, '#eba550'), { delay: d * 3, rest: 1 }));
  const lw = width('Sokoto', 's', 16);
  s.add(rect(sx - lw - 28, sy - 14, lw + 14, 25, 6, bg), s.text(sx - 21, sy + 4, 'Sokoto', 's', 16, '#ffffff', { anchor: 'end' }));
  s.add(s.play('ping', circle(sx, sy, 22, 'none', 'stroke="#eba550" stroke-width="2"'), { origin: [sx, sy], rest: 0.5 }), circle(sx, sy, 6, '#eba550'));
  // Name
  const x = narrow ? 28 : 44, size = narrow ? 47 : 66, y1 = narrow ? 70 : 128;
  s.add(s.text(x, y1, 'Bilyaminu', 'd', size, '#ffffff'), s.text(x, y1 + size * 1.02, 'Bawan Allah', 'd', size, '#ffffff'));
  // The bio line, typed out one part at a time: a cover in the background colour slides off each part
  const parts = ['Founder, HalalNumeriQ', 'Building AI & data tools', 'GitHub Certified'], T = 12, fs = narrow ? 21 : 25, ty = y1 + size * 1.02 + (narrow ? 46 : 58);
  const cw = Math.max(...parts.map(p => width(p, 'r', fs))) + 8;
  s.anim('show', T, [[0, { o: 1 }], [33.2, { o: 1 }], [33.33, { o: 0 }], [99.9, { o: 0 }], [100, { o: 1 }]]);
  const chars = 26, stops = [];
  for (let i = 0; i <= chars; i++) { const at = 1.5 + i * 0.5; stops.push([at, { x: cw * i / chars }], [at + 0.45, { x: cw * i / chars }]); }
  s.anim('type', T, [[0, { x: 0 }], ...stops, [100, { x: cw }]]);
  s.anim('blink', 0.9, [[0, { o: 1 }], [50, { o: 1 }], [51, { o: 0 }], [100, { o: 0 }]]);
  const clip = narrow ? W - 6 : mx - 4;
  s.add(`<clipPath id="c"><rect x="${x - 2}" y="${n(ty - fs)}" width="${n(clip - x)}" height="${n(fs * 1.4)}"/></clipPath>`);
  parts.forEach((p, i) => {
    const delay = i ? i * T / 3 - T : 0;
    const inner = s.text(x, ty, p, 'r', fs, '#d7e3ef') + s.play('type', `<g class="cover">${rect(x - 1, ty - fs, cw + 6, fs * 1.4, 0, bg)}${s.play('blink', rect(x + 1, ty - fs * 0.8, 3, fs, 1, '#4fd1c0'))}</g>`, { delay });
    s.add(`<g clip-path="url(#c)">${s.play('show', inner, { delay, rest: i ? 0 : 1 })}</g>`);
  });
  // with motion off, the covers are removed and the first part stays
  if (frame == null) s.add('<style>@media (prefers-reduced-motion:reduce){.cover{display:none}}</style>');
  return s;
}

// Qareer: pick a job, watch the form fill, then the person presses Submit
function apply(s, c, { jx, jy, jw, jh, jg, fx, fy, fw, fh, rows, rh, rg }) {
  const T = 8, my = jy + jh / 2;
  s.anim('pick', T, [[0, { o: 0 }], [4, { o: 1 }], [94, { o: 1 }], [100, { o: 0 }]]);
  s.anim('hop', T, [[0, { x: 0, o: 0 }], [6, { x: 0, o: 0 }], [8, { x: 0, o: 1 }], [17, { x: fx - jx - jw - 10, o: 1 }], [19, { x: fx - jx - jw - 10, o: 0 }], [100, { x: 0, o: 0 }]]);
  s.anim('ready', T, [[0, { o: 0.3 }], [56, { o: 0.3 }], [61, { o: 1 }], [94, { o: 1 }], [100, { o: 0.3 }]]);
  s.anim('press', T, [[0, { o: 0, sx: 0.2, sy: 0.2 }], [68, { o: 0, sx: 0.2, sy: 0.2 }], [70, { o: 0.9, sx: 0.3, sy: 0.3 }], [80, { o: 0, sx: 1, sy: 1 }], [100, { o: 0, sx: 1, sy: 1 }]]);
  [0.62, 0.5, 0.7].forEach((w, i) => {
    const y = jy + i * (jh + jg), job = (box, a, b, more = '') => rect(jx, y, jw, jh, 7, box, more) + rect(jx + 12, y + jh / 2 - 8, jw * w, 6, 3, a) + rect(jx + 12, y + jh / 2 + 3, jw * w * 0.6, 5, 2.5, b);
    s.add(job(c.card, c.mute, c.faint, `stroke="${c.edge}"`));
    if (!i) s.add(s.play('pick', job(c.teal, c.scene, c.scene) + line(`M${n(jx + jw - 23)} ${n(my)}l4 4l7-8`, c.scene, 2.4)));
  });
  s.add(line(`M${jx + jw + 8} ${n(my)}H${fx - 6}`, c.mute, 2, 'stroke-dasharray="1 6"'), s.play('hop', circle(jx + jw + 5, my, 4.5, c.amber), { rest: 0 }));
  s.add(rect(fx, fy, fw, fh, 9, c.card, `stroke="${c.edge}"`));
  [0.78, 0.9, 0.55, 0.7].slice(0, rows).forEach((w, i) => {
    const x = fx + 12, y = fy + 12 + i * (rh + rg), h = rh * 0.42;
    s.anim(`f${i}`, T, [[0, { sx: 0 }], [20 + i * 9, { sx: 0 }], [28 + i * 9, { sx: 1 }], [94, { sx: 1 }], [100, { sx: 0 }]], 'ease-in-out');
    s.add(rect(x, y, fw - 24, rh, 4, c.faint), s.play(`f${i}`, rect(x + 7, y + (rh - h) / 2, (fw - 38) * w, h, h / 2, c.teal), { origin: [x + 7, y] }));
  });
  const bw = 72, bh = 24, bx = fx + fw - 12 - bw, by = fy + fh - 10 - bh;
  s.add(s.play('ready', rect(bx, by, bw, bh, 6, c.amber) + s.text(bx + bw / 2, by + 17, 'Submit', 's', 15, c.scene, { anchor: 'middle' })));
  s.add(s.play('press', circle(bx + bw / 2, by + bh / 2, 22, 'none', `stroke="${c.ink}" stroke-width="2.5"`), { origin: [bx + bw / 2, by + bh / 2], rest: 0 }));
}

const cards = {
  qonfirm: { name: 'Qonfirm', tag: 'Early access', text: ['Catches bad survey interviews while', 'the enumerator is still in the field.'], scene(s, c) {
    s.anim('scan', 7, [[0, { y: 0, o: 0 }], [4, { y: 0, o: 1 }], [50, { y: 104, o: 1 }], [55, { y: 104, o: 0 }], [100, { y: 104, o: 0 }]]);
    s.anim('mark', 7, [[0, { o: 0 }], [3, { o: 1 }], [70, { o: 1 }], [76, { o: 0 }], [100, { o: 0 }]]);
    [[118, 74, 52], [96, 88, 40], [112, 56, 24], [104, 82, 46]].forEach((bars, i) => {
      const y = 22 + i * 27, bad = i === 2, delay = 0.45 + i * 0.87; let x = 58;
      s.add(circle(34, y, 8, 'none', `stroke="${c.mute}" stroke-width="2"`));
      if (bad) s.add(s.play('mark', rect(20, y - 13, 360, 26, 7, c.amber, 'opacity=".18"'), { delay }));
      for (const w of bars) { s.add(rect(x, y - 4, w, 8, 4, c.mute)); x += w + 14; }
      s.add(s.play('mark', bad
        ? circle(34, y, 9, c.amber) + line(`M34 ${y - 4}v4.500M34 ${y + 4}v.1`, c.scene, 2.2) + rect(294, y - 11, 80, 22, 6, c.amber) + s.text(334, y + 5, 'Too short', 's', 14, c.scene, { anchor: 'middle' })
        : circle(34, y, 9, c.teal) + line(`M30 ${y}l3 3l5.500-6`, c.scene, 2.2), { delay }));
    });
    s.add(s.play('scan', rect(14, 9, 372, 2.5, 1, c.teal), { rest: 0 }));
  } },
  kasafi: { name: 'Kasafi', tag: 'Live on WhatsApp', text: ['Ask Sokoto’s public budget by Hausa voice', 'note. Every figure is checked at its source.'], scene(s, c) {
    s.anim('voice', 1.1, [[0, { sy: 0.45 }], [50, { sy: 1 }], [100, { sy: 0.45 }]], 'ease-in-out');
    s.anim('answer', 8, [[0, { o: 0, y: 8 }], [22, { o: 0, y: 8 }], [28, { o: 1, y: 0 }], [94, { o: 1, y: 0 }], [100, { o: 0, y: 0 }]]);
    s.anim('cite', 8, [[0, { o: 0 }], [40, { o: 0 }], [45, { o: 1 }], [94, { o: 1 }], [100, { o: 0 }]]);
    s.add(rect(20, 14, 214, 44, 12, c.teal), `<path d="M36 28v16l13-8z" fill="${c.scene}"/>`);
    for (let i = 0; i < 26; i++) { const h = 8 + 18 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)), x = 60 + i * 6.3; s.add(s.play('voice', rect(x, 36 - h / 2, 3, h, 1.5, c.scene), { delay: -((i * 7) % 11) / 10, origin: [x, 36] })); }
    s.add(s.play('answer', rect(150, 68, 230, 46, 12, c.card, `stroke="${c.edge}"`) + rect(166, 81, 196, 7, 3.5, c.mute) + rect(166, 97, 74, 7, 3.5, c.mute)));
    s.add(s.play('cite', rect(270, 90, 96, 20, 5, c.amber) + line('M278 100.500l3 3l5.500-6', c.scene, 2) + s.text(291, 105, 'Page cited', 's', 14, c.scene)));
  } },
  qonnect: { name: 'Qonnect', tag: 'WordPress.org', text: ['Share survey results, not respondents.', 'A free WordPress plugin for KoboToolbox.'], scene(s, c) {
    s.anim('send', 6, [[0, { x: 0, o: 0 }], [8, { x: 0, o: 1 }], [28, { x: 62, o: 1 }], [32, { x: 62, o: 0 }], [100, { x: 62, o: 0 }]], 'ease-in-out');
    s.anim('grow', 6, [[0, { sy: 0.05 }], [26, { sy: 0.05 }], [42, { sy: 1 }], [92, { sy: 1 }], [100, { sy: 0.05 }]], 'ease-in-out');
    [84, 104, 72, 96].forEach((w, i) => {
      const y = 22 + i * 27, open = i === 1;
      s.add(rect(20, y - 11, 160, 22, 6, open ? c.teal : c.faint), rect(30, y - 3.5, w, 7, 3.5, open ? c.scene : c.mute));
      s.add(open ? line(`M157 ${y}l4 4l7-8`, c.scene, 2.4) : rect(157, y - 1, 11, 8, 2, c.mute) + line(`M159.500 ${y - 1}v-2.500a3 3 0 0 1 6 0v2.500`, c.mute, 1.8));
    });
    s.add(line('M188 49h52', c.faint, 2, 'stroke-dasharray="1 6"'), s.play('send', circle(186, 49, 4.5, c.amber), { rest: 0 }));
    s.add(rect(252, 11, 128, 104, 8, c.card, `stroke="${c.edge}"`), circle(263, 21, 2.5, c.mute), circle(271, 21, 2.5, c.mute), circle(279, 21, 2.5, c.mute), line('M252.500 30h127', c.edge, 1));
    [34, 58, 44, 68, 26].forEach((h, i) => { const x = 266 + i * 21; s.add(s.play('grow', rect(x, 108 - h, 14, h, 2, i === 3 ? c.amber : c.teal), { delay: i * 0.09, origin: [x, 108] })); });
  } },
  lafazi: { name: 'Lafazi', tag: 'MSc research', text: ['Hausa text-to-speech research that puts', 'tone first. My thesis project at UDUS.'], scene(s, c) {
    const f = u => 62 - 26 * Math.sin(u * 5.6 + 0.5) * (0.65 + 0.35 * Math.cos(u * 3)), N = 46, X = i => 22 + i * 7.9, D = 5;
    s.anim('lit', D, [[0, { o: 1 }], [30, { o: 0 }], [100, { o: 0 }]]);
    for (let i = 0; i < N; i++) {
      const h = 14 + 62 * Math.abs(Math.sin(i * 0.41)) * (0.45 + 0.55 * Math.abs(Math.cos(i * 1.9))), b = col => rect(X(i) - 1.75, 62 - h / 2, 3.5, h, 1.75, col);
      s.add(b(c.mute), s.play('lit', b(c.teal), { delay: i / (N - 1) * D * 0.92 - D, rest: 0 }));
    }
    const pts = Array.from({ length: 47 }, (_, i) => [X(i / 46 * (N - 1)), f(i / 46)]);
    s.add(line('M' + pts.map(p => p.map(n).join(' ')).join('L'), c.scene, 7), line('M' + pts.map(p => p.map(n).join(' ')).join('L'), c.amber, 2.6));
    s.anim('dot', D, [...pts.map(([x, y], i) => [i / 46 * 92, { x: x - pts[0][0], y: y - pts[0][1], o: 1 }]), [93, { x: pts[46][0] - pts[0][0], y: pts[46][1] - pts[0][1], o: 0 }], [100, { x: 0, y: 0, o: 0 }]]);
    s.add(s.play('dot', circle(...pts[0], 7, c.amber, `stroke="${c.scene}" stroke-width="3"`)));
  } },
  qareer: { name: 'Qareer', tag: 'Android app', text: ['Finds jobs in Nigeria, makes your CV and', 'fills the form. Free, in English and Hausa.'], scene(s, c) {
    apply(s, c, { jx: 20, jy: 12, jw: 128, jh: 29, jg: 7, fx: 200, fy: 10, fw: 180, fh: 106, rows: 3, rh: 15, rg: 5 });
  } },
};
export function card(id, mode, frame) {
  const c = theme[mode], d = cards[id], s = new Svg(400, 238, `${d.name}: ${d.text.join(' ')}`, frame);
  s.add('<clipPath id="k"><rect width="400" height="238" rx="12"/></clipPath>', `<g clip-path="url(#k)">${rect(0, 0, 400, 238, 0, c.card)}${rect(0, 0, 400, 126, 0, c.scene)}</g>`);
  d.scene(s, c);
  const tw = width(d.tag, 's', 14);
  s.add(s.text(20, 165, d.name, 'd', 25, c.ink), rect(380 - tw - 20, 146, tw + 20, 25, 12.5, 'none', `stroke="${c.edge}" stroke-width="1.5"`), s.text(370, 163.5, d.tag, 's', 14, c.soft, { anchor: 'end' }));
  d.text.forEach((t, i) => s.add(s.text(20, 194 + i * 22, t, 'r', 17.5, c.soft)));
  s.add(rect(0.5, 0.5, 399, 237, 12, 'none', `stroke="${c.edge}"`));
  return s;
}
// Qareer spans both columns, because it is the fifth card
export function wide(mode, frame) {
  const c = theme[mode], text = ['Finds jobs in Nigeria, makes your CV', 'and fills the application form on your', 'phone. Free, in English and Hausa.'], tag = 'Android app';
  const s = new Svg(804, 238, `Qareer: ${text.join(' ')}`, frame), tw = width(tag, 's', 14);
  s.add('<clipPath id="k"><rect width="804" height="238" rx="12"/></clipPath>', `<g clip-path="url(#k)">${rect(0, 0, 804, 238, 0, c.card)}${rect(368, 0, 436, 238, 0, c.scene)}</g>`);
  apply(s, c, { jx: 392, jy: 24, jw: 146, jh: 54, jg: 14, fx: 594, fy: 24, fw: 186, fh: 190, rows: 4, rh: 24, rg: 10 });
  s.add(s.text(28, 78, 'Qareer', 'd', 34, c.ink), rect(340 - tw - 20, 54, tw + 20, 25, 12.5, 'none', `stroke="${c.edge}" stroke-width="1.5"`), s.text(330, 71.5, tag, 's', 14, c.soft, { anchor: 'end' }));
  text.forEach((t, i) => s.add(s.text(28, 120 + i * 26, t, 'r', 19, c.soft)));
  s.add(rect(0.5, 0.5, 803, 237, 12, 'none', `stroke="${c.edge}"`));
  return s;
}
export const ids = Object.keys(cards);

if (process.argv[1]?.endsWith('art.mjs')) {
  const out = (f, s) => writeFileSync(new URL(`../assets/${f}.svg`, import.meta.url), String(s));
  out('banner', hero(false)); out('banner-phone', hero(true));
  for (const id of ids) for (const m of ['dark', 'light']) out(`${id}-${m}${id === 'qareer' ? '-phone' : ''}`, card(id, m));
  for (const m of ['dark', 'light']) out(`qareer-${m}`, wide(m));
}
