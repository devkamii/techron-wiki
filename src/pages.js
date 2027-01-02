// every page that isn't an item, and the links between all of them. data/pages.json comes from the mods (tools/build_pages.py),
// stats, research, milestones, elements, origins and the glossary are added here because their words already live in the wiki.
// nothing in here touches the browser, so tools/check_guides.mjs can use it too
import { GUIDES } from "./guide.js";
import { ORIGINS } from "./origins.js";
import { STATS } from "./statpage.js";

// kind: [heading, one of them]
export const KINDS = {
  "People and creatures": { mob: ["Mobs", "Mob"], pet: ["Pets", "Pet"], npc: ["People", "Person"], origin: ["Origins", "Origin"] },
  "The world": { place: ["Places", "Place"], season: ["Seasons", "Season"], weather: ["Weather", "Weather"], world: ["Worlds and planets", "World"], star: ["Stars", "Star"], photo: ["Space photos", "Space photo"], satellite: ["Satellites", "Satellite"] },
  "Getting stronger": { skill: ["Skills", "Skill"], stat: ["Stats", "Stat"], perk: ["Glory perks", "Glory perk"], enchant: ["Enchantments", "Enchantment"], reforge: ["Reforges", "Reforge"], gem: ["Gemstones", "Gemstone"], set: ["Armor sets", "Armor set"], effect: ["Effects", "Effect"] },
  "How things work": { system: ["Systems", "System"], word: ["Words", "Word"], command: ["Commands", "Command"], key: ["Keys", "Key"], app: ["Phone apps", "Phone app"] },
  "Science": { research: ["Research", "Research"], milestone: ["Milestones", "Milestone"], element: ["Elements", "Element"], reactor: ["Reactors", "Reactor"], blast: ["Nuclear blasts", "Nuclear blast"], order: ["Android orders", "Android order"], hazard: ["Hazards", "Hazard"], specimen: ["Things under the microscope", "Specimen"], slide: ["Microscope slides", "Slide"] },
  "Nations": { government: ["Governments", "Government"], tier: ["Nation sizes", "Nation size"], land: ["Kinds of land", "Land"], tax: ["Taxes", "Tax"], army: ["Army ranks", "Army rank"], role: ["Army roles", "Army role"], job: ["Jobs", "Job"] },
  "Cooking": { goal: ["Cooking advancements", "Advancement"] },
};
export const KIND = Object.assign({}, ...Object.values(KINDS));
export const itemPath = i => "/item/" + i.replace("techron_", "").replace(":", "/");
const cap = s => s[0].toUpperCase() + s.slice(1);
// the mods write their research in small letters
const NAMES = /(?<!\p{L})(karel čapek|nikolaus otto|heike kamerlingh onnes|freeman dyson|bell labs|nasa|henry bessemer|stockholm|oak ridge|tesla|colorado springs|voyager|henri becquerel|chicago|jan czochralski|lise meitner|christmas|charles parsons|royal navy|kenneth bainbridge|archimedes|general electric)(?!\p{L})/gu;
const say = s => s.replace(NAMES, n => n === "nasa" ? "NASA" : n.replace(/(^| )\p{L}/gu, x => x.toUpperCase())).replace(/°c\b/g, "°C").replace(/(^|[.!?:]\s+|\n)([a-z])(?!B\b)/g, (_, a, b) => a + b.toUpperCase());
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const low = s => s[0].toLowerCase() + s.slice(1);

export function build(items, meta, made) {
  const P = {}, { research: R, milestones: M, elements: E } = meta;
  const add = (id, n, m, i, l, f, s, more) => { P[id] = { n, k: id.split("/")[0], m, i, l, f, s: s.filter(x => x && x.length > 1), ...more }; };
  Object.assign(P, structuredClone(made));

  const has = {};
  for (const i in items) {
    const l = items[i].l, end = l.indexOf(""), top = l.slice(0, end < 0 ? l.length : end).filter(x => /§7:|: §/.test(x)).map(x => x.replace(/§./g, "").replace(/^[^\w]+/, "").split(/: (.*)/));
    for (const [k, v] of top.length ? top : items[i].s || []) if (k) (has[k.replace(/ at level 100$/, "").toLowerCase()] ||= []).push([i, v]);
  }
  for (const [n, hidden, text, more] of STATS) {
    const id = "stat/" + slug(n), rows = (has[n.toLowerCase()] || []).filter(([i]) => items[i].m !== "minecraft").sort((a, b) => parseFloat(b[1].replace(/[^\d.]/g, "")) - parseFloat(a[1].replace(/[^\d.]/g, "")));
    if (!P[id]) add(id, n, "frontier", ["glyph", n[0], "#64a8ff"], "", [["Type", "Stat"]], []);
    P[id].l = "a stat. " + text.match(/^.*?[.](?= |$)/)[0];
    P[id].f.push(["In the menu", hidden ? "Hidden" : "Yes"]);
    P[id].s = [["What it does", text], ...more.length ? [["What raises it", { l: more }]] : [], ...rows.length ? [["Items with it", { t: ["Item", n], r: rows.map(([i, v]) => ["@" + i, v]) }]] : [], ...P[id].s];
  }
  for (const k in R) {
    const r = R[k], kids = Object.keys(R).filter(x => R[x].p.includes(k)), el = r.tab === "materials" && r.el, tab = cap(r.tab.replace("_", " "));
    if (el) continue;
    add("research/" + k, cap(r.n), "nuclear", r.icon, `a step in the research tree${r.rp ? ` that costs ${r.rp} research points` : ". It's free"}. ${say(r.q)}`, [["Type", "Research"], ["Part of the tree", tab], ["Costs", r.rp ? r.rp + " RP" : "Free"]], [
      ["What it teaches you", ...r.d.split("\n").filter(Boolean).map(say)],
      r.u.some(i => items[i]) && ["What it unlocks", { i: r.u.filter(i => items[i]) }],
      (r.p.length || r.ms) && ["What you need first", r.p.length ? { c: r.p.map(x => R[x].tab === "materials" ? "element/" + R[x].el : "research/" + x) } : "Nothing else.", ...r.ms && M[r.ms] ? ["And this milestone:", { c: ["milestone/" + r.ms] }] : []],
      kids.length && ["What comes after", { c: kids.map(x => R[x].tab === "materials" ? "element/" + R[x].el : "research/" + x) }],
      ["Where to find it", "Open the Scientist's Journal and spend your research points there."]], { g: tab, tree: k });
  }
  for (const k in M) add("milestone/" + k, cap(M[k].n), "nuclear", M[k].icon, `a milestone. ${say(M[k].d)}`, [["Type", "Milestone"], ["Gives", M[k].rp + " RP"]], [["How to reach it", say(M[k].d), items[M[k].icon] && { i: [M[k].icon] }].filter(Boolean),
    ["What it gives", `${M[k].rp} research points, once.`], Object.keys(R).some(r => R[r].ms === k) && ["Research that needs it", { c: Object.keys(R).filter(r => R[r].ms === k).map(r => "research/" + r) }]]);
  for (const k in E) {
    const [n, mass, col, melt] = E[k], r = Object.values(R).find(r => r.tab === "materials" && r.el === k), sym = cap(k);
    add("element/" + k, cap(n), "nuclear", ["glyph", sym, col], r ? say(r.q) : `one of the elements Techron works with. A mole of it weighs ${mass} g.`, [["Type", "Element"], ["Symbol", sym], ["Molar mass", mass + " g/mol"], ["Melts at", melt > 3500 ? "Too hot to melt here" : Math.round(melt) + " °C"]],
      [r && ["About it", ...r.d.split("\n").filter(Boolean).map(say)], ["How it comes", "As a powder in seven sizes. Nine of one size make one of the next. They are always pure, so the same metal always fits on one stack.", { i: ["pebble", "pinch", "scoop", "bunch", "pack", "brick", "crate"].map(x => "techron_nuclear:" + x).filter(x => items[x]) }]], { full: !!r, q: 1 });
  }
  for (const o of ORIGINS) add("origin/" + o.id, o.title, "origins", ["face", o.id], `an origin. ${o.line}`, [["Type", "Origin"], ...o.power ? [["Ability", o.power], ["Rests for", o.rest + " seconds"]] : [], ["Pick it if", o.pick]], [
    ["What it's good at", { l: o.good }], ["What it's bad at", o.bad], ...o.power ? [["Ability: " + o.power, o.does, `Press X to use it. Then it rests for ${o.rest} seconds.`]] : [], ["Tips", { l: o.tips }],
    o.power ? ["How to become one", "Pick it when you join for the first time. Later you need an Origin Mirror.", { i: ["techron_origins:origin_mirror"] }] : ["How to have none", "Pick No Origin when you join for the first time."]]);
  for (const [n, t] of GUIDES.find(g => g.id === "words").rows) add("word/" + slug(n), n, "nuclear", ["glyph", n[0], "#64a8ff"], "", [["Type", "Word"]], [["What it means", t]], { q: 1, a: n.includes("(") ? [n.replace(/ \(.*/, "")] : [], bare: 1 });
  return P;
}

/** "a pet that…" becomes "Crystal Mole is a pet that…" */
export function verb(n, l) {
  if (/^(presses|keeps|sells|buys|shows?|gives|holds|moves)\b/.test(l)) return "";
  return !l || /^[A-Z]/.test(l) ? ":" : /s$/.test(n) && !/(ss|us|is)$/.test(n) && !/^(a|an|the|one) /.test(l) ? "are" : "is";
}

// ---- links. names of more than one word are found however they're written. single words only when they're written like a name:
// "Burger" is a dish, "block" is just a word. quiet pages (q) never link on one word, loud ones (w) always do
const TITLED = new Set(["perk", "reforge", "enchant", "milestone", "research", "goal", "order", "specimen", "slide", "star", "photo", "app", "government", "tier", "weather", "role", "army", "stat"]);
const LOUD = new Set("titanium glacite umber tungsten smelter corium yellowcake heartwood goblin sludge yog automaton thyst leviathan ghost bestiary wardrobe garden defense ferocity tritium deuterium plutonium backpack megaphone telescope orrery barometer cookbook grenade".split(" "));
const STOP = new Set("volt mole even split splitting golden patient loaded experience critical execute scientist block till file pack cup brick stick paper string bunch scoop pinch crate pebble menu guide clear speed damage armor map phone four mines notes settings clock camera weather market bank sky lab messages newspaper calculator snake glider pod sponge funnel tray plate bowl pot fork knife spoon glass wrench hammer chain gear fish egg pipe wire cable cart sign door lamp table chair shelf counter stool sink fridge oven grill toaster blender keen heavy sharp swift fuel water milk salt sugar flour rice bread cheese butter cream onion tomato lettuce engineer builder farmer hunter miner explorer gardener lumberjack captain fishing growth tent rope step lily rose plug casing bucket corn bean pea leek kiwi lime plum pear".split(" "));
const WORD = /[\p{L}\p{N}₀-₉]+(?:['’][\p{L}]+)?/gu;
const norm = w => w.toLowerCase().replace("’", "'");
export function linker(items, P) {
  const names = new Map(), starts = new Map();   // starts: how long the longest name is that begins with this word
  const put = (n, to, mod, kind, flags = {}) => {
    const w = (n.match(WORD) || []).map(norm);
    if (!w.length || (w.length === 1 && (flags.q || w[0].length < 3 || (STOP.has(w[0]) && !flags.w)))) return;
    const k = w.join(" ");
    starts.set(w[0], Math.max(starts.get(w[0]) || 1, w.length));
    (names.get(k) || names.set(k, []).get(k)).push({ to, mod, titled: TITLED.has(kind), any: flags.w || LOUD.has(w[0]), one: w.length === 1 });
  };
  for (const id in P) if (!["key", "command", "word"].includes(P[id].k)) for (const n of [P[id].n.replace(/^Tier: /, ""), ...P[id].a || []]) if (!(P[id].k === "research" && !n.includes(" "))) put(n, "/wiki/" + id, P[id].m, P[id].k, P[id]);
  for (const i in items) if (items[i].m !== "minecraft" || items[i].n.includes(" ")) put(items[i].n, itemPath(i), items[i].m, "item");
  const forms = w => [w, ...(/ies$/.test(w) ? [w.slice(0, -3) + "y"] : []), ...(/(s|x|ch|sh|o)es$/.test(w) ? [w.slice(0, -2)] : []), ...(/'s$/.test(w) ? [w.slice(0, -2)] : /[^s]s$/.test(w) ? [w.slice(0, -1)] : []), ...(/men$/.test(w) ? [w.slice(0, -2) + "an"] : [])];
  /** a text in pieces: plain ones, and [text, where it goes]. every page is linked once in a text, and never from itself. */
  return function link(text, { self, mod } = {}) {
    const words = [...text.matchAll(WORD)], out = [], seen = new Set([self]);
    let from = 0;
    for (let i = 0; i < words.length; i++) {
      const at = words[i].index;
      if (text[at - 1] === "/" && !/[\p{L}\p{N}]/u.test(text[at - 2] || " ")) {
        const id = "command/" + words[i][0];
        if (P[id] && !seen.has("/wiki/" + id)) { seen.add("/wiki/" + id); out.push(text.slice(from, at - 1), ["/" + words[i][0], "/wiki/" + id]); from = at + words[i][0].length; }
        continue;
      }
      for (let n = Math.min(starts.get(norm(words[i][0])) || 1, words.length - i); n > 0; n--) {
        const last = words[i + n - 1], stop = last.index + last[0].length;
        let whole = true;
        for (let k = i + 1; k < i + n && whole; k++) whole = /^( |-|\/| & |: |, )$/.test(text.slice(words[k - 1].index + words[k - 1][0].length, words[k].index));
        if (!whole) continue;
        const head = words.slice(i, i + n - 1).map(w => norm(w[0]) + " ").join(""), upper = /^[\p{Lu}\p{N}]/u.test(words[i][0]);
        let hit;
        for (const f of forms(norm(last[0]))) {
          const l = (names.get(head + f) || []).filter(x => x.one ? upper || x.any : upper || !x.titled);
          if (l.length) { hit = l.find(x => x.mod === mod) || l[0]; break; }
        }
        if (!hit) continue;
        if (!seen.has(hit.to)) { seen.add(hit.to); if (at > from) out.push(text.slice(from, at)); out.push([text.slice(at, stop), hit.to]); from = stop; }
        i += n - 1;
        break;
      }
    }
    if (from < text.length) out.push(text.slice(from));
    return out;
  };
}
/** every text on a page, for finding out who talks about whom. */
export const texts = p => [p.l, ...p.f.map(f => f[1]), ...p.s.flatMap(s => s.slice(1).flatMap(b => typeof b === "string" ? [b] : [...b.l || [], ...(b.r || []).flat().filter(c => typeof c === "string" && c[0] !== "@")]))];
/** everything a page points at without words: item boxes and lists of pages. */
export const points = p => p.s.flatMap(s => s.slice(1).flatMap(b => typeof b === "string" ? [] : [...(b.i || []).map(itemPath), ...(b.c || []).map(c => "/wiki/" + c), ...(b.r || []).flat().filter(c => typeof c === "string" && c[0] === "@").map(c => itemPath(c.slice(1)))]));
