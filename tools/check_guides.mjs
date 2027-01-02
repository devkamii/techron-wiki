// checks the words of the wiki: every item, research and guide they name has to exist. node tools/check_guides.mjs
import { readFileSync } from "node:fs";
import { GUIDES, GROUPS } from "../src/guide.js";
import { STARTERS } from "../src/guides.js";
import { ORIGINS } from "../src/origins.js";
import { build, itemPath, KIND, linker, points, texts } from "../src/pages.js";
import { PATHS } from "../src/paths.js";
import { MAKES, NEEDS, powerOf, STORES, WIRES } from "../src/power.js";

const read = f => JSON.parse(readFileSync(new URL("../src/data/" + f, import.meta.url)));
const items = read("items.json"), meta = read("meta.json"), { research } = meta, bad = [];
const item = (i, at) => items[i] || bad.push(`${at}: no item ${i}`);
const steps = (l, at) => l.forEach(([t, text, slots = [], re]) => { if (!text) bad.push(`${at}: "${t}" is empty`); slots.forEach(i => item(i, at)); if (re && !research[re]) bad.push(`${at}: no research ${re}`); });
const ids = GUIDES.map(g => g.id);
ids.forEach((id, n) => ids.indexOf(id) !== n && bad.push("two guides called " + id));
STARTERS.forEach(g => ids.includes(g.id) || bad.push(`${g.id}: no group ${g.group}`));
for (const g of GUIDES) {
  item(g.icon, g.id); (g.need || []).forEach(i => item(i, g.id)); steps(g.steps || [], g.id); steps(g.wrong || [], g.id);
  (g.next || []).forEach(n => ids.includes(n) || bad.push(`${g.id}: no guide ${n}`));
}
for (const p of PATHS) steps([...p.goals, ...p.metas, ...p.tricks], "paths/" + p.id);
for (const [i] of [...NEEDS.flatMap(g => g[2]), ...MAKES, ...STORES, ...WIRES]) { item(i, "power"); if (!powerOf(i).length || /NaN|undefined/.test(powerOf(i).join())) bad.push("power: nothing to say about " + i); }
for (const o of ORIGINS) if (![o.pick, o.bad, ...o.id === "none" ? [] : [o.power, o.rest, o.does], ...o.good, ...o.tips].every(Boolean) || !o.good.length || !o.tips.length) bad.push("origins: something is missing for " + o.id);
const P = build(items, meta, read("pages.json").pages), link = linker(items, P);
const real = new Set([...Object.keys(items).map(itemPath), ...Object.keys(P).map(id => "/wiki/" + id)]);
for (const id in P) {
  const p = P[id], self = "/wiki/" + id;
  if (!p.n || !KIND[p.k] || !p.i || !p.s.length) bad.push(self + ": no name, kind, picture or text");
  for (const to of points(p)) real.has(to) || bad.push(`${self}: no page ${to}`);
  for (const t of texts(p)) {
    const l = link(t || "", { self, mod: p.m });
    if (l.map(x => x[1] && Array.isArray(x) ? x[0] : x).join("") !== (t || "")) bad.push(`${self}: links changed the words of "${t}"`);
    for (const x of l) if (Array.isArray(x) && (!real.has(x[1]) || x[1] === self)) bad.push(`${self}: bad link ${x}`);
  }
}
const to = (t, o) => link(t, o).filter(Array.isArray).map(x => x.join(">")).join();
for (const [t, want, o] of [["Two goblins.", "goblins>/wiki/mob/goblin"], ["A Goblin and a goblin", "", { self: "/wiki/mob/goblin" }], ["mining fortune", ""], ["Mining Fortune", "Mining Fortune>/wiki/stat/mining_fortune"], ["it can clear a block", ""], ["type /trust", "/trust>/wiki/command/trust"]])
  if (to(t, o) !== want) bad.push(`link: "${t}" gave ${to(t, o) || "nothing"}`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${GUIDES.length} guides in ${GROUPS.length} groups, ${Object.keys(P).length} pages, all fine`);
