// THE DASH: the whole README as one instrument panel. The intro (panels.mjs), the open source projects that
// have merged his pull requests, the contribution cluster (cluster.mjs) and the toolbox (the work timeline came out on November 20, 2026, at Jiming's call), stacked in a single plum panel and parted by hairlines. Each section is
// drawn bare (no background or border of its own) and nested as an inner <svg> at its place; the dash draws the one
// sections on GitHub's own page colour (no panel of its own: Jiming, November 20, 2026, "make it the github color like
// the background"), parted by hairlines.
//   build(calendar, theme, now, merged) -> SVG string; merged comes from mergedInto()
import { build as cluster } from "./cluster.mjs";
import { intro, setBare, PAL } from "./panels.mjs";

const SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,SFMono-Regular,Menlo,monospace`;
const TOOLS = [
  ["LANGUAGES", "Python · Java · C# · C · JavaScript / TypeScript · SQL"],
  ["BUILD", "React · Next.js · three.js · FastAPI · Flask · Tailwind"],
  ["AI", "RAG · MCP servers · agent orchestration · evals · PyTorch · YOLOv8"],
  ["INFRA", "AWS · Vercel · Cloudflare Workers · Docker · Git · Linux"],
  ["CARS", "CAN bus · DBC · openpilot · sunnypilot"],
];
const LINKS = ["jimingc.com", "linkedin.com/in/jimingc", "jimingchen2015@gmail.com"];
// the name people know each GitHub organization by; any other shows its own login
const COMPANY = { commaai: "comma.ai", nvidia: "NVIDIA", "nvidia-nemo": "NVIDIA", nvlabs: "NVIDIA", python: "Python", "aws-cloudformation": "AWS", "career-ops-hq": "career-ops" };
// these lead whatever their counts, so the headline never drops one behind "and 2 more"; the rest follow by count
const LEAD = ["comma.ai", "NVIDIA", "AWS", "Python"];
const rank = (c) => (LEAD.includes(c) ? LEAD.indexOf(c) : LEAD.length);
const MIN_STARS = 500, MAX_ROWS = 6;
// pull requests (GraphQL nodes) -> one row per project: organizations' repositories people know, best-known first.
// Only merged work is listed, so every row holds up when someone clicks through to check it.
export function mergedInto(prs) {
  const rows = new Map();
  for (const { repository: r } of prs) {
    if (r.owner.__typename !== "Organization" || r.stargazerCount < MIN_STARS) continue;
    const row = rows.get(r.nameWithOwner) ?? { company: COMPANY[r.owner.login.toLowerCase()] ?? r.owner.login, repo: r.nameWithOwner, avatar: r.owner.avatarUrl, stars: r.stargazerCount, count: 0 };
    row.count++;
    rows.set(r.nameWithOwner, row);
  }
  return [...rows.values()].sort((a, b) => rank(a.company) - rank(b.company) || b.count - a.count || b.stars - a.stars).slice(0, MAX_ROWS);
}
// GitHub's mark (primer/octicons, mark-github-16)
const GITHUB = "M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656";
// THE OPEN SOURCE SECTION: GitHub's mark and a headline, then a card per project, two across (an odd last one runs the
// full width). Placed straight under the intro so nobody scrolls past it (Jiming, January 2, 2027).
// Each card carries the company's own GitHub avatar (row.logo, a data URI: an SVG shown through <img> loads nothing else),
// on white, since some are black lettering on a transparent ground.
function openSource(merged, C, W, top, theme) {
  const names = [...new Set(merged.map((r) => r.company))], total = merged.reduce((a, r) => a + r.count, 0);
  const shown = names.length > 4 ? [...names.slice(0, 3), `${names.length - 3} more`] : names;
  const list = shown.length > 1 ? `${shown.slice(0, -1).join(", ")} and ${shown.at(-1)}` : shown[0];
  const GAP = 12, CH = 62, cw = (W - 60 - GAP) / 2;
  let g = `<g transform="translate(30 ${top + 20}) scale(2.5)"><path d="${GITHUB}" fill="${C.ink}"/></g>`;
  g += `<text x="84" y="${top + 31}" font-family="${SANS}" font-size="9" font-weight="600" letter-spacing="1.6" fill="${C.pink}">OPEN SOURCE ON GITHUB</text>`;
  g += `<text x="84" y="${top + 56}" font-family="${SANS}" font-size="21" font-weight="400" letter-spacing="-0.3" fill="${C.ink}">${total} pull request${total === 1 ? "" : "s"} merged by ${esc(list)}</text>`;
  merged.forEach((r, i) => {
    const wide = i === merged.length - 1 && i % 2 === 0, w = wide ? W - 60 : cw;
    const x = 30 + (i % 2) * (cw + GAP), y = top + 78 + Math.floor(i / 2) * (CH + GAP);
    const L = 40, lx = x + 11, ly = y + 11, id = `logo${theme[0]}-${i}`, tx = r.logo ? lx + L + 14 : x + 18;
    const logo = r.logo ? `<clipPath id="${id}"><rect x="${lx}" y="${ly}" width="${L}" height="${L}" rx="7"/></clipPath><rect x="${lx}" y="${ly}" width="${L}" height="${L}" rx="7" fill="#fff"/><image x="${lx}" y="${ly}" width="${L}" height="${L}" href="${r.logo}" clip-path="url(#${id})"/><rect x="${lx + 0.5}" y="${ly + 0.5}" width="${L - 1}" height="${L - 1}" rx="6.5" fill="none" stroke="${C.tick}" stroke-opacity="0.6"/>` : "";
    g += `<g class="tl" style="animation-delay:${(0.2 + i * 0.12).toFixed(2)}s"><rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${CH - 1}" rx="3" fill="${C.band}" stroke="${C.rose}" stroke-opacity="0.55"/>${logo}`
      + `<text x="${tx}" y="${y + 28}" font-family="${SANS}" font-size="18" font-weight="600" fill="${C.ink}">${esc(r.company)}</text>`
      + `<text x="${tx}" y="${y + 47}" font-family="${MONO}" font-size="11" fill="${C.dim}">${esc(r.repo.split("/")[1])}<tspan fill="${C.rose}">  /  </tspan>${stars(r.stars)} stars</text>`
      + `<text x="${x + w - 18}" y="${y + 32}" text-anchor="end" font-family="${SANS}" font-size="26" font-weight="300" fill="${C.pink}">${r.count}</text>`
      + `<text x="${x + w - 18}" y="${y + 47}" text-anchor="end" font-family="${SANS}" font-size="8" font-weight="600" letter-spacing="1.4" fill="${C.label}">MERGED PR${r.count === 1 ? "" : "S"}</text></g>`;
  });
  return { svg: g, height: 78 + Math.ceil(merged.length / 2) * (CH + GAP) + 8 };
}
const stars = (n) => (n < 1000 ? String(n) : `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, "")}k`);
const heightOf = (svg) => Number(/height="(\d+(?:\.\d+)?)"/.exec(svg)[1]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// an inner section: its own svg, placed at y (its outer width and height kept, so its coordinates hold)
const inner = (svg, y) => svg.replace(/^<svg ([^>]*?)width="(\d+)" height="(\d+)"/, (_, a, w, h) => `<svg ${a}x="0" y="${y}" width="${w}" height="${h}"`);

export function build(calendar, theme = "dark", now, merged = []) {
  const C = PAL[theme];
  setBare(true);
  const parts = [
    intro(theme),
    cluster(calendar, theme, { handle: "Last 12 months on GitHub", bare: true }),
  ];
  setBare(false);
  const W = 840;
  let y = 0, body = "";
  parts.forEach((svg, i) => {
    const h = heightOf(svg);
    if (i) body += `<line x1="30" y1="${y + 2}" x2="${W - 30}" y2="${y + 2}" stroke="${C.bandStroke}"/>`;
    body += inner(svg, y);
    y += h - 8;
    if (i === 0 && merged.length) {
      const os = openSource(merged, C, W, y, theme);
      body += `<line x1="30" y1="${y + 2}" x2="${W - 30}" y2="${y + 2}" stroke="${C.bandStroke}"/>${os.svg}`;
      y += os.height;
    }
  });
  // the toolbox, as the panel's spec sheet, and the links along the foot
  body += `<line x1="30" y1="${y + 2}" x2="${W - 30}" y2="${y + 2}" stroke="${C.bandStroke}"/>`;
  body += `<text x="30" y="${y + 34}" font-family="${SANS}" font-size="9" font-weight="600" letter-spacing="1.6" fill="${C.label}">TOOLBOX</text>`;
  TOOLS.forEach(([k, v], i) => {
    const ty = y + 62 + i * 22;
    body += `<g class="tl" style="animation-delay:${(0.4 + i * 0.12).toFixed(2)}s"><text x="30" y="${ty}" font-family="${SANS}" font-size="9" font-weight="600" letter-spacing="1.6" fill="${C.pink}">${k}</text><text x="142" y="${ty}" font-family="${MONO}" font-size="12" fill="${C.ink}">${esc(v)}</text></g>`;
  });
  y += 62 + TOOLS.length * 22 + 10;
  body += `<line x1="30" y1="${y}" x2="${W - 30}" y2="${y}" stroke="${C.bandStroke}"/>`;
  body += `<text x="30" y="${y + 30}" font-family="${MONO}" font-size="11" fill="${C.dim}">${LINKS.map((l, i) => `${i ? `<tspan fill="${C.rose}">  /  </tspan>` : ""}${esc(l)}`).join("")}</text>`;
  const H = y + 52;

  const label = `Jiming Chen: CS at the University of Maryland, open to 2027 new-grad SWE and APM roles and Winter/Spring 2027 co-ops. A dashboard of the last 12 months on GitHub, ${merged.length ? `open source projects that merged my work (${[...new Set(merged.map((r) => r.company))].join(", ")}), ` : ""}my toolbox and links.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}"><title>${esc(label)}</title>
<defs>
<clipPath id="dash${theme[0]}-clip"><rect x="6" y="4" width="${W - 12}" height="${H - 12}" rx="3"/></clipPath>
</defs>
<style>.tl{animation:tl .6s ease-out both}@keyframes tl{0%{opacity:0;transform:translateX(-6px)}100%{opacity:1;transform:translateX(0px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<g clip-path="url(#dash${theme[0]}-clip)">
${body}
</g>
</svg>`;
}
