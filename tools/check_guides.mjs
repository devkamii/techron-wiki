// checks the words of the wiki: every item, research and guide they name has to exist. node tools/check_guides.mjs
import { readFileSync } from "node:fs";
import { GUIDES, GROUPS } from "../src/guide.js";
import { STARTERS } from "../src/guides.js";
import { ORIGINS } from "../src/origins.js";
import { PATHS } from "../src/paths.js";
import { MAKES, NEEDS, powerOf, STORES, WIRES } from "../src/power.js";

const read = f => JSON.parse(readFileSync(new URL("../src/data/" + f, import.meta.url)));
const items = read("items.json"), { research } = read("meta.json"), bad = [];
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
for (const o of ORIGINS) if (![o.pick, o.bad, o.power, o.rest, o.does, ...o.good, ...o.tips].every(Boolean) || !o.good.length || !o.tips.length) bad.push("origins: something is missing for " + o.id);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(`${GUIDES.length} guides in ${GROUPS.length} groups, all fine`);
