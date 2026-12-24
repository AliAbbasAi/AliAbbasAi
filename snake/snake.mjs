// Draws assets/snake.svg: a red-pencil snake that eats the last year of GitHub contributions.
// In GitHub Actions it reads the real calendar (GITHUB_TOKEN). Locally: node snake/snake.mjs days.json
// where days.json is {"2026-12-01": 5, ...}.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const COLS = 53, ROWS = 7, CELL = 16, GAP = 3, PITCH = CELL + GAP;
const LEFT = 136, TOP = 112, W = 1280, H = 280;
const STEP = 0.085; // seconds per square
const BODY = 7; // squares the body covers
const LINKS = BODY * 2; // drawn at half-square spacing so the body looks joined
const C = { white: '#F7FAF5', green: '#DBEADB', ink: '#14211B', soft: '#46584E', red: '#C22F1B', perf: '#A9BFAE', empty: '#EDF3EC', edge: '#C3D3C6' };
const LEVELS = [C.empty, '#A9D0AF', '#6FAF7D', '#3C8156', '#1D5236'];

async function calendar() {
  if (process.argv[2]) {
    const days = JSON.parse(readFileSync(process.argv[2], 'utf8'));
    const today = new Date(process.argv[3] ?? Date.now());
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - today.getUTCDay() - 52 * 7));
    const max = Math.max(1, ...Object.values(days));
    const weeks = [];
    for (let d = new Date(start), i = 0; d <= today; d.setUTCDate(d.getUTCDate() + 1), i++) {
      const date = d.toISOString().slice(0, 10), n = days[date] ?? 0;
      (weeks[Math.floor(i / 7)] ??= []).push({ date, n, level: n ? Math.min(4, Math.ceil((n / max) * 4)) : 0 });
    }
    return weeks;
  }
  const login = process.env.GITHUB_REPOSITORY_OWNER;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: 'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount contributionLevel}}}}}}',
      variables: { login },
    }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GitHub API: ${JSON.stringify(json.errors ?? json)}`);
  const names = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];
  return json.data.user.contributionsCollection.contributionCalendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount, level: names.indexOf(d.contributionLevel) })));
}

const weeks = (await calendar()).slice(-COLS);
const cells = weeks.flatMap((w, x) => w.map((d) => ({ ...d, x, y: new Date(`${d.date}T00:00:00Z`).getUTCDay() })));
const food = cells.filter((c) => c.level > 0);
const total = cells.reduce((s, c) => s + c.n, 0);

// Shortest route between two squares that does not cross the snake's own body.
function route(from, to, body) {
  const key = (p) => `${p.x},${p.y}`;
  const blocked = new Set(body.map(key));
  const queue = [[from]], seen = new Set([key(from)]);
  while (queue.length) {
    const trail = queue.shift(), at = trail.at(-1);
    if (at.x === to.x && at.y === to.y) return trail.slice(1);
    for (const [dx, dy] of [[1, 0], [0, 1], [0, -1], [-1, 0]]) {
      const next = { x: at.x + dx, y: at.y + dy };
      if (next.x < -1 || next.x > COLS || next.y < 0 || next.y >= ROWS || seen.has(key(next)) || blocked.has(key(next))) continue;
      seen.add(key(next));
      queue.push([...trail, next]);
    }
  }
  return null;
}

const trail = [];
for (let x = -BODY - 3; x <= -1; x++) trail.push({ x, y: 3 });
const go = (to) => {
  const steps = route(trail.at(-1), to, trail.slice(-BODY, -1)) ?? route(trail.at(-1), to, []);
  trail.push(...steps);
};
// Long empty stretches get a weave so the snake is worth watching.
const weave = (toX) => {
  for (let up = true; toX - trail.at(-1).x > 9; up = !up) {
    const x = trail.at(-1).x;
    go({ x: x + 3, y: up ? 1 : 5 });
    go({ x: x + 6, y: up ? 1 : 5 });
  }
};
const left = [...food];
while (left.length) {
  const at = trail.at(-1);
  const gap = (c) => Math.abs(c.x - at.x) + Math.abs(c.y - at.y);
  left.sort((a, b) => gap(a) - gap(b) || a.x - b.x);
  const target = left[0];
  weave(target.x);
  go(target);
  for (let i = left.length - 1; i >= 0; i--) if (trail.some((p) => p.x === left[i].x && p.y === left[i].y)) left.splice(i, 1);
}
weave(COLS);
go({ x: COLS, y: trail.at(-1).y });
for (let i = 1; i <= BODY + 4; i++) trail.push({ x: COLS + i, y: trail.at(-1).y });

const last = trail.length - 1;
const T = last * STEP;
const pct = (i) => +((i / last) * 100).toFixed(3);
const X = (x) => LEFT + x * PITCH, Y = (y) => TOP + y * PITCH;
const turns = trail.filter((p, i) => i === 0 || i === last || (p.x - trail[i - 1].x !== trail[i + 1].x - p.x) || (p.y - trail[i - 1].y !== trail[i + 1].y - p.y));
const move = turns.map((p) => `${pct(trail.indexOf(p))}%{transform:translate(${X(p.x)}px,${Y(p.y)}px)}`).join('');

const eaten = food.map((c, i) => {
  const at = pct(trail.findIndex((p) => p.x === c.x && p.y === c.y));
  return { ...c, id: `e${i}`, frames: `@keyframes e${i}{0%,${at}%{fill:${LEVELS[c.level]}}${(at + 0.01).toFixed(3)}%,98.5%{fill:${C.empty}}100%{fill:${LEVELS[c.level]}}}` };
});
const id = new Map(eaten.map((c) => [c.date, c.id]));

const months = weeks.map((w, x) => ({ x, m: new Date(`${w[0].date}T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' }) }))
  .filter((v, i, a) => i > 0 && v.m !== a[i - 1].m && v.x < COLS - 1);
const font = readFileSync(path.join(here, 'instrument-serif-latin-400-normal.woff2')).toString('base64');
const holes = [], bands = [];
for (let y = 20; y < H; y += 40) for (const x of [24, W - 24]) holes.push(`<circle cx="${x}" cy="${y}" r="7.5" fill="#000"/>`);
for (let y = 0; y < H; y += 80) bands.push(`<rect y="${y}" width="${W}" height="40" fill="${C.green}"/>`);

// Without animation the snake rests in the top margin.
const rest = (k) => `translate(${X(COLS - 2 - k / 2)}px,${TOP - 62}px)`;
const segment = (k) => {
  const size = k === 0 ? CELL + 6 : CELL + 1 - k * 0.55, off = (CELL - size) / 2;
  const eyes = k === 0 ? `<path d="M${off + 3.5} ${CELL / 2 - 4}h7v5.5h-7zM${off + 11.5} ${CELL / 2 - 4}h7v5.5h-7zM${off + 1} ${CELL / 2 - 3.4}h${size - 2}" fill="${C.ink}" stroke="${C.ink}" stroke-width="1.4"/>` : '';
  return `<g class="s s${k}"><rect x="${off}" y="${off}" width="${size}" height="${size}" rx="${k === 0 ? 6 : 5}" fill="${C.red}"/>${eyes}</g>`;
};
const ks = Array.from({ length: LINKS + 1 }, (_, k) => k);
const label = `${total} contribution${total === 1 ? '' : 's'} in the last year`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}, shown as a calendar that a small red snake is eating">
<style>@font-face{font-family:'ISerif';src:url(data:font/woff2;base64,${font}) format('woff2')}
.t{font:38px 'ISerif',Georgia,serif;fill:${C.ink}}.m{font:19px 'ISerif',Georgia,serif;fill:${C.soft}}
${ks.map((k) => `.s${k}{transform:${rest(k)}}`).join('')}
@media (prefers-reduced-motion:no-preference){.s{animation:go ${T.toFixed(2)}s linear infinite}${ks.map((k) => `.s${k}{animation-delay:${((k * STEP) / 2 - T).toFixed(3)}s}`).join('')}
${eaten.map((c) => `#${c.id}{animation:${c.id} ${T.toFixed(2)}s linear ${(-T).toFixed(3)}s infinite}`).join('')}}
@keyframes go{${move}}${eaten.map((c) => c.frames).join('')}</style>
<mask id="p"><rect width="${W}" height="${H}" rx="4" fill="#fff"/>${holes.join('')}</mask>
<g mask="url(#p)"><rect width="${W}" height="${H}" fill="${C.white}"/>${bands.join('')}<path d="M48 0V${H}M${W - 48} 0V${H}" stroke="${C.perf}" stroke-width="1.5" stroke-dasharray="5 5"/></g>
<text class="t" x="${LEFT}" y="60">${label}</text>
${months.map((v) => `<text class="m" x="${X(v.x)}" y="${TOP - 12}">${v.m}</text>`).join('')}
${cells.map((c) => `<rect${id.has(c.date) ? ` id="${id.get(c.date)}"` : ''} x="${X(c.x)}" y="${Y(c.y)}" width="${CELL}" height="${CELL}" rx="3" fill="${LEVELS[c.level]}" stroke="${C.edge}" stroke-width="1"/>`).join('')}
<clipPath id="c"><rect x="49" width="${W - 98}" height="${H}"/></clipPath><g clip-path="url(#c)">${ks.reverse().map(segment).join('')}</g>
</svg>`;
writeFileSync(path.join(path.dirname(here), 'assets/snake.svg'), svg);
console.log(`snake.svg: ${label}, ${food.length} active days, ${T.toFixed(1)}s loop, ${(svg.length / 1024).toFixed(0)} KB`);
