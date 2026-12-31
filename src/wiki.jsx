// the pages for everything that isn't an item, the list of all of them, and the parts item pages share with them
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { all, extra, items, link, MODS, pages, path, plain, rank, RARITY } from "./data.js";
import { GUIDES } from "./guide.js";
import { KIND, KINDS, points, texts, verb } from "./pages.js";
import { go, Here, Icon, Ref, say, Slot, Text, useTitle } from "./ui.jsx";

const cap = s => s[0].toUpperCase() + s.slice(1);
const VISIBLE = Object.keys(pages);
export const of = kind => VISIBLE.filter(id => pages[id].k === kind);

// ---- somewhere else. half of the time a page or a guide, otherwise an item
const any = l => l[Math.floor(Math.random() * l.length)];
const FUN = all.filter(i => !items[i].v), READ = [...VISIBLE.map(id => "/wiki/" + id), ...GUIDES.map(g => "/guide/" + g.id)];
export function random() {
  const now = decodeURI(location.hash.slice(1));
  let to;
  do to = Math.random() < .5 ? any(READ) : path(any(FUN)); while (to === now);
  go(to);
}

// ---- who talks about whom, worked out once, when somebody first asks
let back;
function backlinks() {
  if (back) return back;
  back = new Map();
  const say = (to, from) => { if (to !== from) (back.get(to) || back.set(to, new Set()).get(to)).add(from); };
  for (const id of VISIBLE) { const p = pages[id], at = "/wiki/" + id; points(p).forEach(to => say(to, at)); texts(p).forEach(t => link(String(t), { mod: p.m }).forEach(x => Array.isArray(x) && say(x[1], at))); }
  for (const g of GUIDES) [g.lead, ...(g.steps || []).map(s => s[1]), ...(g.rows || []).map(r => r[1]), ...(g.wrong || []).map(r => r[1])].forEach(t => link(t).forEach(x => Array.isArray(x) && say(x[1], "/guide/" + g.id)));
  return back;
}
const title = to => to.startsWith("/guide/") ? "Guide: " + GUIDES.find(g => g.id === to.slice(7)).title : pages[to.slice(6)].n;
/** pages that name this one. it waits until the page is drawn, because the first time takes a moment. */
export function Mentions({ to, skip = [] }) {
  const [l, set] = useState([]), [open, setOpen] = useState(false);
  useEffect(() => { const t = setTimeout(() => set([...backlinks().get(to) || []].filter(x => !skip.includes(x))), 60); return () => clearTimeout(t); }, [to]);
  return l.length > 0 && <><h2>Pages that mention it <small>{l.length}</small></h2><p className="tags">{(open ? l : l.slice(0, 24)).map(x => <a key={x} className="chip" href={"#" + x}>{title(x)}</a>)}{l.length > 24 && !open && <button className="quiet" onClick={() => setOpen(true)}>Show all</button>}</p></>;
}

/** the contents box. it reads the headings that are really there, so no page has to list its own. */
export function Contents({ dep }) {
  const me = useRef(null), [l, set] = useState([]);
  useLayoutEffect(() => {
    const body = me.current.parentNode, read = () => { const h = [...body.querySelectorAll("h2")].map(x => [x.firstChild?.nodeType === 3 ? [...x.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join("") : x.textContent, x]); set(o => o.length === h.length && o.every((x, k) => x[0] === h[k][0] && x[1] === h[k][1]) ? o : h); };
    read();
    const see = new MutationObserver(read);   // some parts come later, like chemistry and the mentions
    see.observe(body, { childList: true });
    return () => see.disconnect();
  }, [dep]);
  return <nav ref={me} className="contents" aria-label="Contents" hidden={l.length < 3}><b>Contents</b><ol>{l.map(([t, el], k) => <li key={k}><button onClick={() => el.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{t}</button></li>)}</ol></nav>;
}

/** the box on the right: a name, a picture and facts. rows can be [heading] too. */
export function Info({ name, icon, size, r, rows, children }) {
  return <aside><div className={"info r-" + (r || "common")}>
    <p className="head">{name}</p>
    <div className="pic"><Icon i={icon} s={size} /></div>
    <dl>{rows.filter(Boolean).map(([k, v], n) => v === undefined ? <p key={n} className="sub-head">{k}</p> : <div key={n}><dt>{k === "Item ID" ? k : <Text t={k} />}</dt><dd>{typeof v === "string" && k !== "Item ID" ? <Text t={v} /> : v}</dd></div>)}</dl>
  </div>{children}</aside>;
}

const ItemLink = ({ i }) => <span className="cell"><Slot i={i} size={22} plain /><Ref to={path(i)}><span className={"r-" + items[i].r}>{items[i].n}</span></Ref></span>;
export const PageLink = ({ id }) => <a className="pagelink" href={"#/wiki/" + id}><Icon i={pages[id].i} s={22} />{pages[id].n}</a>;
const Cell = ({ c }) => typeof c !== "string" ? c : c[0] === "@" ? <ItemLink i={c.slice(1)} /> : <Text t={c} />;
export function Table({ t, r }) {
  const table = <div className="table facts-table"><table><thead><tr>{t.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{r.map((row, k) => <tr key={k}>{row.map((c, n) => <td key={n}><Cell c={c} /></td>)}</tr>)}</tbody></table></div>;
  return r.length > 40 ? <details className="fold"><summary>Show all {r.length}</summary>{table}</details> : table;
}
function Block({ b }) {
  if (typeof b === "string") return <p><Text t={b} /></p>;
  if (b.l) return <ul className="dots">{b.l.map(x => <li key={x}><Text t={x} /></li>)}</ul>;
  if (b.r) return <Table {...b} />;
  if (b.i) return <div className="slots">{b.i.map(i => <Slot key={i} i={i} size={32} />)}</div>;
  return <p className="tags">{b.c.map(id => <PageLink key={id} id={id} />)}</p>;
}

const group = (l, key) => [...l.reduce((m, x) => { const k = key(x); return (m.get(k) || m.set(k, []).get(k)).push(x) && m; }, new Map())];
/** the box at the bottom with everything of the same kind. */
export function Navigation({ title, rows, now }) {
  return <nav className="navbox" aria-label={title}><details open={rows.reduce((s, r) => s + r[1].length, 0) < 90}><summary>{title}</summary>
    {rows.map(([k, l]) => <div key={k} className="navrow">{k && <b className={"r-" + k.toLowerCase()}>{k}</b>}<p>{l.map(([to, n, icon, r]) => to === now ? <strong key={to}><Icon i={icon} s={18} />{n}</strong> : <a key={to} href={"#" + to} className={r && "r-" + r}><Icon i={icon} s={18} />{n}</a>)}</p></div>)}
  </details></nav>;
}
const byRarity = (a, b) => RARITY.indexOf(b[0].toLowerCase()) - RARITY.indexOf(a[0].toLowerCase());
export function ItemNavigation({ i }) {
  const e = items[i], l = all.filter(x => items[x].m === e.m && items[x].t === e.t && !items[x].v);
  if (l.length < 2 || e.m === "minecraft") return null;
  // shortcut: the first 150 of a kind, "every item" has the rest. a list of all 500 dishes would be longer than the page
  return <><Navigation now={path(i)} title={`${MODS[e.m][0]}: ${e.t}`} rows={group([...l].sort((a, b) => rank(b) - rank(a) || items[a].n.localeCompare(items[b].n, "en", { numeric: true })).slice(0, 150), x => cap(items[x].r)).map(([k, l]) => [k, l.map(x => [path(x), items[x].n, x])])} />
    {l.length > 150 && <p className="note">The first 150. <a href={`#/items?mod=${e.m}&type=${encodeURIComponent(e.t)}`}>See all {l.length}</a></p>}</>;
}
function KindNavigation({ id }) {
  const k = pages[id].k, rows = group(of(k), x => pages[x].r ? cap(pages[x].r) : pages[x].g || "").map(([g, l]) => [g, l.map(x => ["/wiki/" + x, pages[x].n, pages[x].i])]);
  return <Navigation now={"/wiki/" + id} title={KIND[k][0]} rows={rows.sort(byRarity)} />;
}

export const Lead = ({ n, l, r }) => { const v = verb(n, l); return <p className="lead"><b className={r && "r-" + r}>{n}</b>{v === ":" ? ": " : v ? ` ${v} ` : " "}<Text t={l} /></p>; };

// ============================================================ one page
export function Topic({ id }) {
  const p = pages[id], self = "/wiki/" + id, here = useMemo(() => ({ self, mod: p.m }), [id]);
  useTitle(p.n);
  const list = p.s.flatMap(s => s.slice(1)).flatMap(b => b.c || []).map(c => "/wiki/" + c);
  return <Here value={here}><main id="topic">
    <p className="crumbs"><a href="#/wiki">All pages</a> / <a href={"#/wiki/" + p.k}>{KIND[p.k][0]}</a></p>
    <div className="two">
      <Info name={p.n} icon={p.i} size={p.i[0] === "mobs" ? 190 : 112} r={p.r} rows={p.f} />
      <div className="body">
        <h1 className={p.r && "r-" + p.r}>{p.n}</h1>
        {p.l && <Lead n={p.n} l={p.l} r={p.r} />}
        <Contents dep={id} />
        {p.s.map(([t, ...b]) => <section key={t} className="part"><h2>{t}</h2>{b.map((x, k) => <Block key={k} b={x} />)}</section>)}
        {p.tree && <p><a href={"#/research/" + p.tree}>See it in the research tree</a></p>}
        <Mentions to={self} skip={list} />
        <h2>Navigation</h2><KindNavigation id={id} />
        <p className="tags cats">Categories: <a className="chip" href={"#/wiki/" + p.k}>{KIND[p.k][0]}</a>{MODS[p.m] && <a className="chip" href={"#/items?mod=" + p.m}>{MODS[p.m][0]}</a>}{p.r && <a className={"chip r-" + p.r} href={"#/items?rarity=" + p.r}>{cap(p.r)}</a>}</p>
      </div>
    </div>
  </main></Here>;
}

// ============================================================ every page
export function Everything({ kind }) {
  useTitle(kind ? KIND[kind][0] : "All pages");
  if (kind) {
    const groups = group(of(kind), x => pages[x].r ? cap(pages[x].r) : pages[x].g || "").sort(byRarity);
    return <main id="topics"><p className="crumbs"><a href="#/wiki">All pages</a></p><h1>{KIND[kind][0]} <small className="formula">{of(kind).length}</small></h1>
      {groups.map(([g, l]) => <section key={g}>{g ? <h2 className={"r-" + g.toLowerCase()}>{g}</h2> : <br />}<div className="cards">{l.map(id => <a key={id} className="card" href={"#/wiki/" + id}><Icon i={pages[id].i} s={44} /><span><b>{pages[id].n}</b><small className="two-lines">{say(pages[id].l || pages[id].s[0]?.[1] || "")}</small></span></a>)}</div></section>)}
    </main>;
  }
  return <main id="topics"><h1>All pages</h1><p className="lead">Everything in Techron has its own page. Words that are a thing in the game take you there. Don't know where to start? <button className="link" onClick={random}>Go to a random page</button></p>
    {Object.entries(KINDS).map(([t, l]) => <section key={t}><h2>{t}</h2><div className="cards">{Object.entries(l).map(([k, [n]]) => { const l = of(k); return <a key={k} className="card" href={"#/wiki/" + k}><Icon i={pages[l[0]].i} s={44} /><span><b>{n}</b><small className="one-line">{l.slice(0, 5).map(x => pages[x].n).join(", ")}</small></span><em>{l.length}</em></a>; })}</div></section>)}
    <section><h2>Bigger lists</h2><div className="cards">
      {[["/items", "Items", "Every item, block and tool", "techron_frontier:titanium_drill_655", all.length], ["/guide", "Guides", "How to do things, step by step", "techron_nuclear:journal", GUIDES.length], ["/chemistry", "Chemistry", "Every chemical and every reaction", "techron_chemistry:conical_flask_250ml", ""], ["/power", "Power", "What everything needs and makes", "techron_nuclear:cable", ""], ["/upgrades", "Upgrades", "What to go for next", "techron_frontier:forge", ""]].map(([to, n, t, i, c]) => <a key={to} className="card" href={"#" + to}><Icon i={i} s={44} /><span><b>{n}</b><small>{t}</small></span><em>{c}</em></a>)}
    </div></section>
  </main>;
}

// ============================================================ what the mods know about an item
const cash = v => "$" + v.toLocaleString("en-US", { minimumFractionDigits: v % 1 ? 2 : 0 });
const chance = p => p >= 1 ? "Always" : `${+(p * 100).toPrecision(3)}% (1 in ${Math.round(1 / p).toLocaleString("en-US")})`;
const roman = n => ["", "I", "II", "III", "IV", "V"][n] || n;
export function itemRows(i) {
  const e = items[i], x = extra[i] || {}, yes = v => v ? "Yes" : "No";
  return [["Type", e.t], ["Rarity", <span className={"r-" + e.r}>{cap(e.r)}</span>], ["Mod", e.m === "minecraft" ? "Minecraft" : <a href={"#/items?mod=" + e.m}>{MODS[e.m][0]}</a>],
    x.set && ["Set", <Ref to={"/wiki/" + x.set}>{pages[x.set].n}</Ref>], x.gem && ["Gemstone", <Ref to={"/wiki/" + x.gem}>{pages[x.gem].n}</Ref>], x.dur && ["Durability", x.dur.toLocaleString("en-US")], x.slots && ["Gem Slots", String(x.slots)],
    e.s?.length && ["Stats"], ...(e.s || []).map(([k, v]) => [cap(k), String(v)]),
    e.m !== "minecraft" && ["Item properties"], ...e.m === "minecraft" ? [] : [["Admin Shop buys it", x.sell ? cash(x.sell) : "No"], ["Shopkeepers trade it", yes(x.shop)], ["Can be reforged", yes(x.forge)], ["Can be pressed", yes(x.press)], ["Goes in a sack", yes(x.sack)]],
    ["Item metadata"], ["Item ID", <code>{i}</code>]];
}
export function Obtaining({ i }) {
  const x = extra[i] || {};
  return <>
    {x.drop && <Table t={["From", "Chance", "How many"]} r={x.drop.map(([id, p, a, b]) => [<PageLink id={id} />, chance(p), a === b ? String(a) : `${a} to ${b}`])} />}
    {x.shop && <Table t={["Shopkeeper", "You pay", "They pay you"]} r={x.shop.map(([id, buy, sell]) => [<PageLink id={id} />, buy ? "about " + cash(buy) : "-", sell ? "up to " + cash(sell) : "-"])} />}
    {x.unpress && <p>Press {x.unpress[1]} <ItemLink i={x.unpress[0]} /> into one.</p>}
  </>;
}
export function ItemMore({ i }) {
  const x = extra[i] || {};
  return <>
    {x.press && <><h2>Compacting</h2><p>{x.press[1]} of these press into one <ItemLink i={x.press[0]} />. <Ref to="/wiki/system/compacting">How compacting works</Ref></p></>}
    {x.minion && <><h2>What it does</h2><p>It makes one <ItemLink i={x.minion[1]} /> every {x.minion[0] < 60 ? x.minion[0] + " seconds" : x.minion[0] < 3600 ? +(x.minion[0] / 60).toFixed(1) + " minutes" : +(x.minion[0] / 3600).toFixed(1) + " hours"} at tier I. It needs {x.minion[2]}. <Ref to="/wiki/system/minions">How minions work</Ref></p></>}
    {x.forge && <><h2>Reforges that fit</h2><p className="tags">{x.forge.map(id => <PageLink key={id} id={id} />)}</p></>}
  </>;
}
export const History = ({ i }) => extra[i]?.hist ? <><h2>History</h2><Table t={["Date", "Version", "What changed"]} r={extra[i].hist.map(([d, v, t]) => [new Date(d + "T12:00").toLocaleDateString("en-US", { dateStyle: "medium" }), v || "-", t])} /></> : null;
export function ItemLead({ i }) {
  const e = items[i], t = e.t.toLowerCase(), r = e.r;
  return <p className="lead"><b className={"r-" + r}>{e.n}</b> is {/^[aeiou]/.test(r) ? "an" : "a"} <span className={"r-" + r}>{cap(r)}</span> {e.m === "minecraft" ? "item from Minecraft" : <><a href={"#/items?type=" + encodeURIComponent(e.t)}>{t}</a> from <a href={"#/items?mod=" + e.m}>Techron {MODS[e.m][0]}</a></>}.</p>;
}
