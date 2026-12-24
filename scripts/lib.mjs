// Small helpers for drawing the profile's SVGs. No dependencies.
import { readFileSync } from 'node:fs';
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const fonts = read('./glyphs.json'); // d = Bricolage Grotesque 700, r / s = Source Sans 3 400 / 600 (both SIL OFL)
export const nigeria = read('./nigeria.json'); // dot grid made from Natural Earth (public domain)
export const n = v => String(Math.round(v * 100) / 100);

// Text is drawn as shapes, so it looks the same on every device.
export function width(str, font, size) {
  const { g, k } = fonts[font]; let x = 0;
  [...str].forEach((c, i) => { x += g[c][0] + (k[c + str[i + 1]] || 0); });
  return x * size / 1000;
}

export class Svg {
  // frame: a time in seconds draws that moment as a still, for checking the motion
  constructor(w, h, label, frame) { Object.assign(this, { w, h, label, frame, body: [], defs: new Map(), css: [], anims: new Map() }); }
  add(...s) { this.body.push(...s); return this; }
  text(x, y, str, font, size, fill, { anchor = 'start', op } = {}) {
    const { g, k } = fonts[font], s = size / 1000, w = width(str, font, size);
    let cx = 0, out = '';
    [...str].forEach((c, i) => {
      if (g[c][1]) {
        const id = font + c.codePointAt(0).toString(36);
        this.defs.set(id, `<path id="${id}" d="${g[c][1]}"/>`);
        out += `<use href="#${id}" x="${Math.round(cx)}"/>`;
      }
      cx += g[c][0] + (k[c + str[i + 1]] || 0);
    });
    const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    return `<g fill="${fill}"${op ? ` opacity="${op}"` : ''} transform="translate(${n(left)} ${n(y)}) scale(${s})">${out}</g>`;
  }
  // stops: [[percent, {o, x, y, sx, sy}], ...]; origin is the point that scaling keeps still
  anim(name, dur, stops, ease = 'linear') {
    this.anims.set(name, { dur, stops, ease });
    const css = p => [p.o != null && `opacity:${n(p.o)}`,
      (p.x != null || p.y != null || p.sx != null || p.sy != null) &&
      `transform:${[(p.x != null || p.y != null) && `translate(${n(p.x || 0)}px,${n(p.y || 0)}px)`, (p.sx != null || p.sy != null) && `scale(${n(p.sx ?? 1)},${n(p.sy ?? 1)})`].filter(Boolean).join(' ')}`].filter(Boolean).join(';');
    this.css.push(`@keyframes ${name}{${stops.map(([t, p]) => `${n(t)}%{${css(p)}}`).join('')}}.${name}{animation:${name} ${dur}s ${ease} infinite both}`);
  }
  // Wrap shapes in an animation. rest: what shows when motion is off (reduced motion).
  play(name, inner, { delay = 0, origin, rest } = {}) {
    const a = this.anims.get(name);
    if (this.frame == null) {
      const st = [delay && `animation-delay:${n(delay)}s`, origin && `transform-origin:${n(origin[0])}px ${n(origin[1])}px`].filter(Boolean).join(';');
      return `<g class="${name}"${st ? ` style="${st}"` : ''}${rest != null ? ` opacity="${rest}"` : ''}>${inner}</g>`;
    }
    let t = this.frame - delay, p = t < 0 ? 0 : (t % a.dur) / a.dur * 100, i = 0;
    while (i < a.stops.length - 2 && a.stops[i + 1][0] <= p) i++;
    const [ta, A] = a.stops[i], [tb, B] = a.stops[i + 1];
    let u = Math.min(1, Math.max(0, (p - ta) / (tb - ta || 1)));
    const m = /steps\((\d+)/.exec(a.ease); if (m) u = Math.floor(u * m[1]) / m[1]; else if (a.ease !== 'linear') u = u * u * (3 - 2 * u);
    const v = (k, d) => A[k] == null && B[k] == null ? null : (A[k] ?? d) + ((B[k] ?? d) - (A[k] ?? d)) * u;
    const [ox, oy] = origin || [0, 0], o = v('o', 1) ?? rest;
    return `<g${o != null ? ` opacity="${n(o)}"` : ''} transform="translate(${n(v('x', 0) || 0)} ${n(v('y', 0) || 0)}) translate(${n(ox)} ${n(oy)}) scale(${n(v('sx', 1) ?? 1)} ${n(v('sy', 1) ?? 1)}) translate(${n(-ox)} ${n(-oy)})">${inner}</g>`;
  }
  toString() {
    const css = this.frame == null && this.css.length ? `<style>@media (prefers-reduced-motion:no-preference){${this.css.join('')}}</style>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${this.label}"><title>${this.label}</title>${css}<defs>${[...this.defs.values()].join('')}</defs>${this.body.join('')}</svg>\n`;
  }
}
export const rect = (x, y, w, h, r, fill, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" ${more}/>`;
export const circle = (x, y, r, fill, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, w, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

export const theme = {
  dark: { card: '#10233c', scene: '#0b1a2e', edge: '#24405f', ink: '#ffffff', soft: '#b6c6d8', mute: '#34516f', faint: '#1c3450', teal: '#4fd1c0', amber: '#eba550', levels: ['#19304a', '#1d5560', '#26837f', '#38b0a3', '#6fe8d6'] },
  light: { card: '#ffffff', scene: '#e9f0f6', edge: '#cbd8e4', ink: '#0d1f35', soft: '#46586c', mute: '#a9bccd', faint: '#d5e0ea', teal: '#0c8f83', amber: '#d17f16', levels: ['#e3eaf1', '#b5e3dc', '#6fc9bd', '#2ba396', '#0b6f66'] },
};
