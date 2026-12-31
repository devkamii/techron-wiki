import items from "./data/items.json";
import recipes from "./data/recipes.json";
import meta from "./data/meta.json";
import made from "./data/pages.json";
import pixel from "./art/pixel.webp";
import pixel32 from "./art/pixel32.webp";
import solid from "./art/solid.webp";
import mobs from "./art/mobs.webp";
import { build, linker } from "./pages.js";

export { items, recipes, meta };
export const SHEETS = { pixel, pixel32, solid, mobs };
/** every page that isn't an item, what the mods know about each item, and the thing that finds names in a text. */
export const pages = build(items, meta, made.pages), extra = made.items, link = linker(items, pages);
export const RARITY = ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
export const rank = i => RARITY.indexOf(items[i].r);
export const MODS = {
  nuclear: ["Nuclear", "Machines, power, reactors and very expensive bombs", "techron_nuclear:reactor_controller"],
  chemistry: ["Chemistry", "Elements, reactions and the lab", "techron_chemistry:conical_flask_250ml"],
  culinary: ["Culinary", "Cooking, furniture and your own restaurant", "techron_culinary:beef_stew"],
  nations: ["Nations", "Nations, land, money and war", "techron_nations:map_table"],
  seasons: ["Seasons", "Seasons, weather and forecasts", "techron_seasons:barometer"],
  celestial: ["Celestial", "Real stars, satellites and drones to other worlds", "techron_celestial:orrery"],
  frontier: ["Frontier", "Mines, drills, farming gear and minions", "techron_frontier:titanium_drill_655"],
  voice: ["Voice", "Proximity voice chat, walkie-talkies and radio towers", "techron_voice:walkie_talkie"],
  backpacks: ["Backpacks", "Backpacks with upgrades that charge your batteries", "techron_backpacks:backpack"],
  shopkeepers: ["Shopkeepers", "Shopkeepers whose prices move with what you trade", "techron_shopkeepers:hologram_projector"],
  phone: ["Phone", "A phone with messages, calls, chess and apps", "techron_phone:phone"],
  registry: ["Registry", "An ID with your photo, permits, clerks and a court", "techron_registry:id_card"],
  botany: ["Botany", "Glass domes with their own climate, vanilla and frostbloom", "techron_botany:vanilla"],
  building: ["Building", "Vertical slabs, half slabs, a trowel and a chalk line", "techron_building:trowel"],
  origins: ["Origins", "Pick a species with one special ability", "techron_origins:origin_mirror"],
  press: ["Press", "A daily newspaper, mail and signed contracts", "techron_press:newspaper"],
};
export const STATION = {
  crafting: "Crafting table", bench: "Drafting bench", smelting: "Furnace", blasting: "Blast furnace", smoking: "Smoker", campfire: "Campfire", stonecutting: "Stonecutter",
  washing: "Ore washer", sifting: "Ore sifter", processing: "Machine", kitchen: "Kitchen", cutting: "Cutting board", drying: "Drying rack", chemistry: "In glassware", smelter: "Smelter", forge: "Miner's forge", market: "Farmers' market",
};
export const path = i => "/item/" + i.replace("techron_", "").replace(":", "/");
export const fromPath = (m, n) => (m === "minecraft" ? m : "techron_" + m) + ":" + n;
export const plain = s => s.replace(/§./g, "");
export const all = Object.keys(items).filter(i => items[i].m !== "minecraft");

const push = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
export const makes = new Map(), uses = new Map(), stationOf = new Map(), kids = new Map(), needed = new Map();
recipes.forEach((r, n) => {
  new Set(r.out.map(o => o.i).filter(Boolean)).forEach(i => push(makes, i, n));
  new Set(r.in.flatMap(x => x.o || [])).forEach(i => push(uses, i, n));
  if (r.at) push(stationOf, r.at, n);
});
for (const i of all) {
  if (items[i].v) push(kids, items[i].v, i);
  for (const n of items[i].get?.needs || []) push(needed, n, i);
}

// ---- a whole shopping list: from an item back to things you find, buy or weigh
const best = new Map();
function pick(i, open = new Set()) {
  if (best.has(i)) return best.get(i);
  if (items[i].m === "minecraft" || items[i].get || open.has(i)) return null;
  open.add(i);
  let found = null;
  for (const n of makes.get(i) || []) {
    const r = recipes[n], out = r.out.find(o => o.i === i);
    if (out.p || r.k === "sifting") continue;
    const parts = r.in.filter(x => !x.keep && x.o).map(x => x.o[0]);
    if (parts.some(p => open.has(p))) continue;
    parts.forEach(p => pick(p, open));
    found = { r, makes: out.n || 1 };
    break;
  }
  open.delete(i);
  best.set(i, found);
  return found;
}
export function shopping(item, amount = 1) {
  const order = [], seen = new Set();
  (function walk(i) {
    if (seen.has(i)) return;
    seen.add(i);
    const p = pick(i);
    if (p) p.r.in.forEach(x => !x.keep && x.o && walk(x.o[0]));
    order.unshift(i);
  })(item);
  const need = new Map([[item, amount]]), base = [], steps = [], tools = new Set(), weigh = new Map();
  for (const i of order) {
    const p = pick(i), n = need.get(i) || 0;
    if (!n) continue;
    if (!p) { base.push([i, n]); continue; }
    const times = Math.ceil(n / p.makes);
    if (i !== item) steps.push([i, n]);
    if (p.r.at && p.r.at !== "minecraft:crafting_table") tools.add(p.r.at);
    for (const x of p.r.in) {
      if (x.keep) { if (x.o) tools.add(x.o[0]); continue; }
      if (x.o) need.set(x.o[0], (need.get(x.o[0]) || 0) + times * (x.n || 1));
      else if (typeof x.gr === "number") { const k = x.e || x.f[0]; weigh.set(k, [(weigh.get(k)?.[0] || 0) + times * x.gr, x]); }
    }
  }
  return { base: base.sort((a, b) => b[1] - a[1]), steps: steps.reverse(), tools: [...tools], weigh: [...weigh] };
}

// ---- search: names first, then what the lore says
const hay = Object.keys(items).map(i => [i, items[i].n.toLowerCase(), (plain(items[i].l.join(" ")) + " " + items[i].t + " " + items[i].m).toLowerCase()]);
export function find(q, limit = 1e9) {
  const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!w.length) return [];
  const out = [];
  for (const [i, n, l] of hay) {
    let s = 0;
    for (const x of w) {
      const at = n.indexOf(x);
      const k = at === 0 ? 5 : at > 0 && n[at - 1] === " " ? 4 : at > 0 ? 3 : l.includes(x) ? 1 : 0;
      if (!k) { s = 0; break; }
      s += k;
    }
    if (s) out.push([s - n.length / 100 - (items[i].v ? 1 : 0) - (items[i].m === "minecraft" ? 2 : 0), i]);
  }
  return out.sort((a, b) => b[0] - a[0]).slice(0, limit).map(x => x[1]);
}
