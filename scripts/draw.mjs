// Draws the README's dash (scripts/dash.mjs: the intro, the contribution cluster, the projects that merged his pull
// requests and the toolbox in one panel) from GitHub's API, into dist/dash-dark.svg and dist/dash-light.svg.
// No dependencies: Node 20+, a token in GITHUB_TOKEN (or GH_TOKEN).
//   node scripts/draw.mjs [login] [outDir]
import { mkdirSync, writeFileSync } from "node:fs";
import { build, mergedInto, AWARDS } from "./dash.mjs";

const LOGIN = process.argv[2] || "Jiming-C";
const OUT = process.argv[3] || "dist";
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!TOKEN) throw new Error("set GITHUB_TOKEN");

const QUERY = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { contributionDays { date contributionCount contributionLevel weekday } } } } } }`;
// public pull requests that other people's repositories have merged
const MERGED = `query($q: String!, $after: String) { search(query: $q, type: ISSUE, first: 100, after: $after) {
  pageInfo { hasNextPage endCursor }
  nodes { ... on PullRequest { repository { nameWithOwner stargazerCount owner { login __typename avatarUrl(size: 120) } } } } } }`;

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "readme-dash" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || json));
  return json.data;
}

const calendar = (await gql(QUERY, { login: LOGIN })).user.contributionsCollection.contributionCalendar;
const prs = [];
for (let after = null, more = true; more; ) {
  const { search } = await gql(MERGED, { q: `author:${LOGIN} -user:${LOGIN} is:pr is:merged is:public`, after });
  prs.push(...search.nodes);
  ({ hasNextPage: more, endCursor: after } = search.pageInfo);
}
const merged = mergedInto(prs);
const awards = AWARDS.map((a) => ({ ...a }));
// each company's avatar, inlined; a card whose avatar fails to load is drawn without one
await Promise.all([...merged, ...awards].map(async (r) => {
  try {
    const res = await fetch(r.avatar);
    const type = res.headers.get("content-type") ?? "";
    if (res.ok && type.startsWith("image/")) r.logo = `data:${type.split(";")[0]};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
    else console.warn(`no logo for ${r.repo ?? r.by}: ${res.status} ${type}`);
  } catch (e) { console.warn(`no logo for ${r.repo ?? r.by}: ${e.message}`); }
}));
// NOW on the work timeline is the calendar's last day
const [y, m] = calendar.weeks.at(-1).contributionDays.at(-1).date.split("-").map(Number);

mkdirSync(OUT, { recursive: true });
for (const theme of ["dark", "light"]) writeFileSync(`${OUT}/dash-${theme}.svg`, build(calendar, theme, [y, m], merged, awards));
console.log(`dash: ${calendar.totalContributions} contributions, merged into ${merged.map((r) => `${r.repo} x${r.count}`).join(", ") || "nothing yet"} -> ${OUT}/dash-{dark,light}.svg`);
