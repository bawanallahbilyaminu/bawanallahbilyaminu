// Draws the last 16 weeks of contributions, with a snake that eats them.
// The GitHub Action runs this once a day. Run: GITHUB_TOKEN=... node scripts/contributions.mjs <login>
import { writeFileSync, readFileSync } from 'node:fs';
import { Svg, rect, circle, theme, width } from './lib.mjs';
const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 }, WEEKS = 16;

export async function load(login) {
  const query = 'query($l:String!){user(login:$l){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionLevel}}}}}}';
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' }, body: JSON.stringify({ query, variables: { l: login } }) });
  const j = await r.json();
  const cal = j.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) throw new Error('GitHub sent no calendar: ' + JSON.stringify(j.errors || j));
  return { total: cal.totalContributions, weeks: cal.weeks.slice(-WEEKS).map(w => w.contributionDays.map(d => ({ date: d.date, row: d.weekday, level: LEVEL[d.contributionLevel] }))) };
}

export function draw({ total, weeks }, mode, narrow, frame) {
  const c = theme[mode], P = narrow ? 22 : 30, S = P - 4, W = narrow ? 400 : 880, H = narrow ? 322 : 300;
  const gx = narrow ? 24 : 36, gy = narrow ? 116 : 46, big = total.toLocaleString('en-US');
  const s = new Svg(W, H, `${big} contributions on GitHub in the last year`, frame);
  s.add(rect(0.5, 0.5, W - 1, H - 1, 14, c.card, `stroke="${c.edge}"`));
  // Route: down one week, up the next, then home along the lane above the grid
  const route = []; weeks.forEach((_, x) => { for (let i = 0; i < 7; i++) route.push([x, x % 2 ? 6 - i : i]); });
  const end = weeks.length % 2 ? 7 : -1;
  for (let x = weeks.length - 1; x >= 0; x--) route.push([x, end]);
  if (end === 7) route.push(...[7, 6, 5, 4, 3, 2, 1, 0, -1].map(y => [-1, y]), [0, -1]);
  const step = 0.11, T = route.length * step, at = ([x, y]) => ({ x: x * P, y: y * P, o: 1 });
  const turns = route.map((p, i) => [i, p]).filter(([i, p]) => { const a = route[i - 1], b = route[i + 1]; return !a || !b || a[0] + b[0] !== 2 * p[0] || a[1] + b[1] !== 2 * p[1]; });
  s.anim('go', T, [...turns.map(([i, p]) => [i / route.length * 100, at(p)]), [100, at(route[0])]]);
  s.anim('eat', T, [[0, { o: 0 }], [22, { o: 0 }], [34, { o: 1 }], [100, { o: 1 }]]);
  const visit = new Map(route.map((p, i) => [p.join(), i]));
  weeks.forEach((days, x) => days.forEach(d => {
    const cell = fill => rect(gx + x * P, gy + d.row * P, S, S, 5, fill);
    s.add(cell(c.levels[0]));
    if (d.level) s.add(s.play('eat', cell(c.levels[d.level]), { delay: visit.get([x, d.row].join()) * step - T }));
  }));
  const LEN = 6;
  for (let i = LEN; i >= 0; i--) {
    const k = i * 1.1, z = S + 2 - k * 1.4, o = (S - z) / 2;
    const eyes = i ? '' : circle(gx + S * 0.32, gy + S * 0.36, S * 0.1, '#0d1f35') + circle(gx + S * 0.68, gy + S * 0.36, S * 0.1, '#0d1f35');
    s.add(s.play('go', rect(gx + o, gy + o, z, z, 7, c.amber, i ? `opacity="${1 - i * 0.09}"` : '') + eyes, { delay: i * step * 0.8 - T, rest: 0 }));
  }
  // Months
  let last = '', lx = -99;
  weeks.forEach((days, x) => {
    const m = new Date(days[0].date + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
    if (m !== last && x - lx > 1) { s.add(s.text(gx + x * P, gy + 7 * P + 15, m, 'r', 14, c.soft)); lx = x; }
    last = m;
  });
  if (narrow) s.add(s.text(24, 60, big, 'd', 46, c.ink), s.text(34 + width(big, 'd', 46), 42, 'contributions', 'r', 17.5, c.soft), s.text(34 + width(big, 'd', 46), 61, 'in the last year', 'r', 17.5, c.soft));
  else s.add(s.text(560, 134, big, 'd', 84, c.ink), s.text(562, 172, 'contributions in the last year', 'r', 22, c.soft), s.text(562, 202, 'The last 16 weeks, redrawn every day', 'r', 17, c.soft));
  return s;
}

if (process.argv[1]?.endsWith('contributions.mjs')) {
  const data = process.argv[3] ? JSON.parse(readFileSync(process.argv[3])) : await load(process.argv[2]);
  for (const m of ['dark', 'light']) for (const p of [false, true])
    writeFileSync(new URL(`../assets/contributions-${m}${p ? '-phone' : ''}.svg`, import.meta.url), String(draw(data, m, p)));
}
