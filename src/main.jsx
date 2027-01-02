import { StrictMode, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { all, extra, find, fromPath, items, kids, makes, meta, MODS, needed, pages, path, plain, rank, RARITY, recipes, shopping, stationOf, uses } from "./data.js";
import { Face, go, Here, Icon, Logo, Lore, Mc, pretty, Recipe, Seg, say, Slot, stats, swap, Text as Words, TipProvider, useJump, useRoute, useTip, useTitle, Weigh } from "./ui.jsx";
import { Contents, Everything, History, Info, ItemLead, ItemMore, ItemNavigation, itemRows, Mentions, Obtaining, random, Topic } from "./wiki.jsx";
import { KIND } from "./pages.js";
import { CHAINS } from "./chains.js";
import { PATHS } from "./paths.js";
import { GROUPS, GUIDES, KEYS, NEWS } from "./guide.js";
import { carries, MAKES, NEEDS, powerOf, STORES, VOLTS, WIRES } from "./power.js";
import { ORIGINS } from "./origins.js";
import { HEALERS, STATS } from "./statpage.js";
import { Reactor } from "./reactor.js";
import { FIX, RUN } from "./runreactor.js";
import "./style.css";

const cap = s => s[0].toUpperCase() + s.slice(1);
const researchPath = k => "#/wiki/" + (meta.research[k].tab === "materials" ? "element/" + meta.research[k].el : "research/" + k);
const fmt = n => n.toLocaleString("en-US");
// the big chemistry file loads only when a page needs it
let chem;
const loadChem = () => chem ||= import("./data/chemistry.json").then(m => m.default);
function useChem(want = true) {
  const [c, set] = useState(null);
  useEffect(() => { if (want) loadChem().then(set); }, [want]);
  return c;
}

// ============================================================ the bar
const TABS = [["/", "Home"], ["/guide", "Guides"], ["/wiki", "All pages"], ["/items", "Items"], ["/power", "Power"], ["/research", "Research"], ["/chemistry", "Chemistry"], ["/origins", "Origins"], ["/paths", "Paths"], ["/upgrades", "Upgrades"], ["/stats", "Stats"]];
// guides and paths by name, for the search. a guide is found by its title, its first line or its id
const PAGES = [...GUIDES.map(g => [g.title, "/guide/" + g.id, g.icon, "Guide", g.lead + g.id]), ["How to run a reactor", "/reactor", "techron_nuclear:reactor_controller", "Guide", "start scram meltdown"], ["Power: what everything needs", "/power", "techron_nuclear:cable", "Page", "electricity energy joules volts"], ...ORIGINS.map(o => ["Origin: " + o.title, "/origins/" + o.id, "techron_origins:origin_mirror", "Origin", o.power + " species race"]), ...PATHS.map(p => ["Path: " + p.title, "/paths/" + p.id, pathIcon(p), "Path", ""])].concat(Object.entries(pages).filter(([, p]) => p.k !== "origin").map(([id, p]) => [p.n, "/wiki/" + id, p.i, KIND[p.k][1], (p.a || []).join(" ") + " " + KIND[p.k].join(" ")])).map(x => [...x, (x[0] + " " + x[4]).toLowerCase()]);
function pathIcon(p) { return p.goals.flatMap(g => g[2])[0] || "techron_nuclear:journal"; }
function findPages(q, limit) { const w = q.toLowerCase().split(/\s+/).filter(Boolean); return w.length ? PAGES.filter(x => w.every(k => x[5].includes(k))).map(x => { const n = x[0].toLowerCase(), t = w.join(" "); return [x, n === t ? 4 : n.startsWith(t) ? 3 : n.includes(t) ? 2 : n.includes(w[0]) ? 1 : 0]; }).sort((a, b) => b[1] - a[1]).slice(0, limit).map(x => x[0]) : []; }
const Dice = () => <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 2v14h14V5Z" /><circle cx="8.5" cy="8.5" r="1.6" /><circle cx="15.5" cy="8.5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="8.5" cy="15.5" r="1.6" /><circle cx="15.5" cy="15.5" r="1.6" /></svg>;
function Bar({ at }) {
  const nav = useRef(null), pill = useRef(null);
  const on = TABS.findIndex(([p]) => p === "/" ? at === "/" : at.startsWith(p) || p === "/guide" && at.startsWith("/reactor") || p === "/items" && at.startsWith("/item/"));
  useEffect(() => {
    const fit = () => {
      const b = nav.current?.querySelectorAll("a")[on];
      pill.current.style.opacity = b ? 1 : 0;
      if (b) { pill.current.style.width = b.offsetWidth + "px"; pill.current.style.transform = `translateX(${b.offsetLeft}px)`; nav.current.scrollTo({ left: b.offsetLeft - 60, behavior: "smooth" }); }
    };
    fit(); document.fonts?.ready.then(fit); addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [on]);
  return <header id="bar">
    <a href="#/" className="home" aria-label="Techron Wiki, home"><Logo cls="mark" /><span>Wiki</span></a>
    <nav id="tabs" ref={nav}><i id="pill" ref={pill} />{TABS.map(([p, t], i) => <a key={p} href={"#" + p} className={i === on ? "on" : ""} aria-current={i === on ? "page" : undefined}>{t}</a>)}</nav>
    <button className="dice" onClick={random} title="Random page" aria-label="Go to a random page"><Dice /><span>Random</span></button>
    <Search />
  </header>;
}
function Search({ big }) {
  const [q, setQ] = useState(""), [open, setOpen] = useState(false), [k, setK] = useState(0), input = useRef(null), box = useRef(null);
  // guides come first, unless you typed exactly what an item is called
  const hits = useMemo(() => {
    const i = find(q, 7).map(i => [items[i].n, path(i), i, MODS[items[i].m]?.[0] || "Minecraft", "r-" + items[i].r]), g = findPages(q, 4), same = x => x?.[0].toLowerCase() === q.trim().toLowerCase();
    return same(i[0]) && !same(g[0]) ? [i[0], ...g, ...i.slice(1)] : [...g, ...i];
  }, [q]);
  useEffect(() => {
    if (big) return;
    const key = e => { if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !/INPUT|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); input.current.focus(); input.current.select(); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [big]);
  useEffect(() => { const f = e => { if (!box.current?.contains(e.target)) setOpen(false); }; addEventListener("pointerdown", f); return () => removeEventListener("pointerdown", f); }, []);
  const leave = to => { go(to); setOpen(false); setQ(""); input.current.blur(); };
  const key = e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setK(v => (v + (e.key === "ArrowDown" ? 1 : -1) + hits.length + 1) % (hits.length + 1)); }
    if (e.key === "Enter" && q.trim()) hits[k] ? leave(hits[k][1]) : leave("/items?q=" + encodeURIComponent(q));
    if (e.key === "Escape") { setOpen(false); input.current.blur(); }
  };
  return <div className={"search" + (big ? " big" : "")} ref={box} role="search">
    <input ref={input} type="search" value={q} placeholder={big ? "Search an item, a mob, a guide" : "Search"} aria-label="Search the wiki" spellCheck="false" onChange={e => { setQ(e.target.value); setK(0); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={key} />
    {open && q.trim() && <div className="hits">
      {hits.map(([name, to, icon, kind, rar], n) => <button key={to} className={n === k ? "at" : ""} onPointerMove={() => setK(n)} onClick={() => leave(to)}><Icon i={icon} s={26} /><span className={rar?.startsWith("r-") ? rar : undefined}>{name}</span><small>{kind}</small></button>)}
      <button className={"all" + (k === hits.length ? " at" : "")} onPointerMove={() => setK(hits.length)} onClick={() => leave("/items?q=" + encodeURIComponent(q))}>{hits.length ? "See every item" : "Nothing by that name. Open the item list"}</button>
    </div>}
  </div>;
}

// ============================================================ home
function Home() {
  useTitle("");
  const top = useMemo(() => all.filter(i => rank(i) >= 4 && !items[i].c).concat(all.filter(i => rank(i) === 3 && !items[i].c)).slice(0, 24), []);
  return <main id="home">
    <section className="hero">
      <Logo cls="logo" />
      <h1>Wiki</h1>
      <p className="count">{fmt(all.length + Object.keys(pages).length + GUIDES.length)} pages, {fmt(all.length)} items, {fmt(recipes.length)} recipes, {Object.keys(meta.research).length} things to research</p>
      <Search big />
      <div className="dock"><a className="play" href="#/guide/gravel">Start here</a><a className="quiet tall" href="#/guide">All guides</a><a className="quiet tall" href="#/wiki">All pages</a><button className="quiet tall" onClick={random}>Random page</button><a className="quiet tall" href="#/download">Download</a></div>
    </section>
    <section>
      <h2>Good places to start <small><a href="#/guide">all {GUIDES.length} guides</a></small></h2>
      <div className="cards">{["gravel", "electricity", "culinary", "lab", "firstmine", "money"].map(k => <GuideCard key={k} g={GUIDE[k]} />)}</div>
    </section>
    <section>
      <h2>Mods</h2>
      <div className="cards">{Object.entries(MODS).map(([m, [n, about, i]]) => <a key={m} className="card" href={"#/items?mod=" + m}><Icon i={i} s={48} /><span><b>{n}</b><small>{about}</small></span><em>{all.filter(x => items[x].m === m).length}</em></a>)}</div>
    </section>
    <section>
      <h2>Rarest things you can get</h2>
      <div className="slots">{top.map(i => <Slot key={i} i={i} size={40} />)}</div>
    </section>
    <section>
      <h2>Keys and commands</h2>
      <div className="keys">{KEYS.map(([k, t]) => <p key={k}><kbd>{k}</kbd><span><Words t={t} /></span></p>)}</div>
    </section>
  </main>;
}

// ============================================================ the client
function Download() {
  useTitle("Download");
  const [c, set] = useState();
  useEffect(() => { fetch("client.json", { cache: "no-cache" }).then(r => r.json()).then(set).catch(() => set(null)); }, []);
  const d = c && String(c.build), when = c && new Date(+d.slice(0, 4), d.slice(4, 6) - 1, +d.slice(6, 8)).toLocaleDateString("en-US", { dateStyle: "long" });
  return <main id="download"><h1>Techron Client</h1>
    <p className="lead">Everything you need to play: the game, every Techron mod and the settings. For Windows.</p>
    {c === null ? <p className="note">It isn't up yet. Come back a little later.</p> : c && <><div className="dock"><a className="play" href={c.url}>Download</a></div><p className="note">Version {c.version} from {when}, {Math.round(c.size / 1e6)} MB</p></>}
    <section><h2>How it works</h2><div className="rows">
      {[["Open it", "Windows may ask because it doesn't know the file. Click More info, then Run anyway"], ["Sign in and press Play", "The first start downloads Minecraft, about 1 GB"], ["Forget about updates", "When there's a new version it gets it by itself and opens again. That happens when you start it or press Play"]].map(([a, b]) => <div className="row" key={a}><div><b>{a}</b><small>{b}</small></div></div>)}
    </div></section>
    <section><h2>What's new</h2><div className="rows">{NEWS.map(([a, b]) => <div className="row" key={a}><div><b>{a}</b><small>{b}</small></div></div>)}</div></section>
  </main>;
}

// ============================================================ items
const SORT = [["rarity", "Rarity"], ["name", "Name"], ["mod", "Mod"], ["type", "Type"]];
function Items({ query }) {
  useTitle("Items");
  const q = new URLSearchParams(query), get = (k, d = "") => q.get(k) || d;
  const set = (k, v) => { const n = new URLSearchParams(query); v ? n.set(k, v) : n.delete(k); const s = n.toString(); swap("/items" + (s ? "?" + s : "")); };
  const mod = get("mod"), rar = get("rarity"), type = get("type"), text = get("q"), sort = get("sort", text.trim() ? "match" : "rarity"), up = get("dir") === "up", open = get("variants") === "all", list = get("view") === "list";
  const [typed, setTyped] = useState(text), timer = useRef();
  useEffect(() => { setTyped(text); }, [text]);
  const base = useMemo(() => (text.trim() ? find(text).filter(i => items[i].m !== "minecraft") : all).filter(i => (open || text.trim() || !items[i].v) && (!mod || items[i].m === mod)), [text, mod, open]);
  const types = useMemo(() => [...base.reduce((m, i) => m.set(items[i].t, (m.get(items[i].t) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]), [base]);
  const typedList = base.filter(i => !type || items[i].t === type);
  const shown = typedList.filter(i => !rar || items[i].r === rar);
  const near = new Map(base.map((i, n) => [i, n]));
  const name = sort === "match" ? (a, b) => near.get(a) - near.get(b) : (a, b) => items[a].n.localeCompare(items[b].n, "en", { numeric: true });
  const key = { match: () => "Best matches", rarity: i => items[i].r, name: i => (/[a-z]/i.test(items[i].n[0]) ? items[i].n[0].toUpperCase() : "#"), mod: i => items[i].m, type: i => items[i].t }[sort];
  const groups = [...[...shown].sort(name).reduce((m, i) => (m.get(key(i)) || m.set(key(i), []).get(key(i))).push(i) && m, new Map())];
  groups.sort((a, b) => sort === "rarity" ? RARITY.indexOf(b[0]) - RARITY.indexOf(a[0]) : a[0].localeCompare(b[0]));
  if (up) groups.reverse();
  const title = g => sort === "rarity" ? <span className={"r-" + g}>{cap(g)}</span> : sort === "mod" ? MODS[g][0] : g;
  return <main id="items">
    <h1>Items</h1>
    <div className="filters">
      <input type="search" value={typed} placeholder="Name, lore or type" aria-label="Filter items" spellCheck="false" onChange={e => { const v = e.target.value; setTyped(v); clearTimeout(timer.current); timer.current = setTimeout(() => set("q", v), 180); }} />
      <Seg label="Mod" value={mod} set={v => set("mod", v)} options={[["", "All"], ...Object.entries(MODS).map(([m, [n]]) => [m, n])]} />
      <div className="chips" role="group" aria-label="Rarity">{RARITY.map(r => { const n = typedList.filter(i => items[i].r === r).length; return n || rar === r ? <button key={r} aria-pressed={rar === r} className={"chip r-" + r + (rar === r ? " on" : "")} onClick={() => set("rarity", rar === r ? "" : r)}>{cap(r)} <small>{n}</small></button> : null; })}</div>
      <div className="line">
        <label>Sort by <select value={sort} onChange={e => set("sort", e.target.value === (text.trim() ? "match" : "rarity") ? "" : e.target.value)}>{(text.trim() ? [["match", "Best match"], ...SORT] : SORT).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        {sort !== "match" && <button className="quiet" onClick={() => set("dir", up ? "" : "up")}>{sort === "rarity" ? (up ? "Common first" : "Rarest first") : up ? "Z to A" : "A to Z"}</button>}
        <label>Type <select value={type} onChange={e => set("type", e.target.value)}><option value="">All types</option>{types.map(([t, n]) => <option key={t} value={t}>{t} ({n})</option>)}</select></label>
        <button className="quiet" aria-pressed={list} onClick={() => set("view", list ? "" : "list")}>{list ? "Show as boxes" : "Show as list"}</button>
        <button className="quiet" aria-pressed={open} onClick={() => set("variants", open ? "" : "all")}>{open ? "Hide other colours and sizes" : "Show every colour and size"}</button>
      </div>
    </div>
    {findPages(text, 6).length > 0 && <p className="tags">Pages: {findPages(text, 6).map(([t, to]) => <a key={to} className="chip" href={"#" + to}>{t}</a>)}</p>}
    {groups.map(([g, l]) => <section key={g} className="group">
      <h2>{title(g)} <small>{l.length}</small></h2>
      {list ? <div className="rows">{l.map(i => <Row key={i} i={i} />)}</div> : <div className="slots">{l.map(i => <Slot key={i} i={i} size={40} badge={!open && kids.get(i)?.length} />)}</div>}
    </section>)}
    {!shown.length && <p className="empty">Nothing matches. <button className="link" onClick={() => go("/items")}>Clear the filters</button></p>}
  </main>;
}
const about = i => items[i].l.map(plain).find(l => l && !/^[^a-z]*[A-Za-z ./]+: /.test(l) && l !== "Techron Nations") || "";
function Row({ i, note }) {
  const e = items[i];
  return <div className="row"><Slot i={i} size={32} /><a href={"#" + path(i)}><b className={"r-" + e.r}>{e.n}</b><small>{note || about(i)}</small></a><span className="ver">{MODS[e.m]?.[0] || "Minecraft"}</span></div>;
}

// ============================================================ one item
function Item({ i }) {
  const e = items[i];
  useTitle(e.n);
  const made = makes.get(i) || [], used = uses.get(i) || [], here = stationOf.get(i) || [], re = meta.research[e.re];
  const chemy = useChem([...made, ...used].some(n => recipes[n].k === "chemistry"));
  const base = e.v || i, family = kids.get(base) || [], chains = CHAINS.flatMap(([, l]) => l).filter(c => c[2].includes(i));
  const [all_, setAll] = useState(false);
  const usedFor = [...new Set(used.flatMap(n => recipes[n].out.map(o => o.i).filter(Boolean)))];
  const finds = needed.get(i) || [];
  const list = useMemo(() => shopping(i), [i]), power = powerOf(i), read = GUIDES.filter(g => [...g.need || [], ...(g.steps || []).flatMap(x => x[2])].includes(i));
  const place = useMemo(() => ({ self: path(i), mod: e.m }), [i]);
  const src = made.filter(n => !(recipes[n].k === "sifting"));
  const sifted = made.filter(n => recipes[n].k === "sifting");
  return <Here value={place}><main id="item">
    <p className="crumbs"><a href="#/items">Items</a>{e.m !== "minecraft" && <> / <a href={"#/items?mod=" + e.m}>{MODS[e.m][0]}</a> / <a href={"#/items?mod=" + e.m + "&type=" + encodeURIComponent(e.t)}>{e.t}</a></>}</p>
    <div className="two">
      <Info name={e.n} icon={i} size={e.i[0] === "solid" ? 124 : 128} r={e.r} rows={itemRows(i)}><div className="tip still"><Lore i={i} links /></div></Info>
      <div className="body">
        <h1 className={"r-" + e.r}>{e.n}</h1>
        <ItemLead i={i} />
        <Contents dep={i} />
        {family.length > 0 && <><h2>Comes in</h2><div className="slots">{[base, ...family].map(x => <Slot key={x} i={x} size={28} />)}</div></>}

        {e.g && <><h2>How to use it</h2>
          <ol className="how">{e.g.filter(l => !l.startsWith("!")).map(l => <li key={l}><Words t={l} /></li>)}</ol>
          {e.g.filter(l => l.startsWith("!")).map(l => <p key={l} className="note"><Words t={l.slice(1)} /></p>)}</>}

        {power.length > 0 && <><h2>Power</h2><div className="power"><Icon i="techron_nuclear:cable" s={36} /><div>{power.map(x => typeof x === "string" ? <p key={x}>{x}</p> : <b key={x[0]}>{x[0]} <em>{x[1]}</em></b>)}<p><a href="#/power">What everything needs</a> · <a href="#/guide/electricity">Get electricity fast</a></p></div></div></>}

        <ItemMore i={i} />

        <h2>How to get it</h2>
        {e.c && <p>Creative mode only.</p>}
        {re && <p className="need"><Icon i={re.icon} s={28} /><span>Unlock <a href={researchPath(e.re)}>{cap(re.n)}</a> first{re.rp ? `, ${re.rp} RP` : ""}</span></p>}
        {e.get && !e.c && <div className="need"><span><Words t={say(e.get.w) + "."} /></span>{e.get.needs?.map(n => <Slot key={n} i={n} size={28} />)}</div>}
        <Obtaining i={i} />
        {src.map(n => <Recipe key={n} r={recipes[n]} names={chemy?.substances} open />)}
        {sifted.map(n => <Recipe key={n} r={recipes[n]} />)}
        {e.m === "minecraft" && !made.length && !extra[i]?.drop && !extra[i]?.shop && <p>An ordinary Minecraft item. Techron adds no new way to get it.</p>}
        {list.base.length + list.weigh.length > 0 && list.steps.length > 0 && <details className="fold"><summary>Everything it takes, from nothing</summary>
          <h3>Gather</h3><div className="parts">{list.base.map(([x, n]) => <Slot key={x} i={x} n={n} />)}{list.weigh.map(([k, [g, x]]) => <Weigh key={k} x={{ ...x, gr: g, mol: 0, dry: false }} names={chemy?.substances} />)}</div>
          <h3>Make along the way</h3><div className="parts">{list.steps.map(([x, n]) => <Slot key={x} i={x} n={n} />)}</div>
          {list.tools.length > 0 && <><h3>Have ready</h3><div className="parts">{list.tools.map(x => <Slot key={x} i={x} />)}</div></>}
        </details>}

        {chains.map(c => <Chain key={c[0]} c={c} now={i} />)}

        {usedFor.length > 0 && <><h2>Used to make <small>{usedFor.length}</small></h2>
          <div className="slots">{usedFor.slice(0, all_ ? 999 : 48).map(x => <Slot key={x} i={x} size={32} />)}</div>
          {usedFor.length > 48 && !all_ && <button className="quiet" onClick={() => setAll(true)}>Show all {usedFor.length}</button>}
          <details className="fold"><summary>Show the recipes</summary>{used.slice(0, 60).map(n => <Recipe key={n} r={recipes[n]} names={chemy?.substances} />)}{used.length > 60 && <p className="note">The first 60 of {used.length}.</p>}</details></>}
        {finds.length > 0 && <><h2>Lets you get</h2><div className="slots">{finds.map(x => <Slot key={x} i={x} size={32} />)}</div></>}
        {here.length > 0 && <><h2>Made with this <small>{here.length}</small></h2><details className="fold" open={here.length < 13}><summary>{here.length} recipe{here.length > 1 && "s"}</summary>{here.slice(0, 80).map(n => <Recipe key={n} r={recipes[n]} />)}</details></>}
        {read.length > 0 && <><h2>Guides that use it</h2><p className="tags">{read.map(g => <a key={g.id} className="chip" href={"#/guide/" + g.id}>{g.title}</a>)}</p></>}
        {e.why && <><h2>The real science</h2><p><Words t={say(e.why)} /></p></>}
        <History i={i} />
        <Mentions to={path(i)} skip={read.map(g => "/guide/" + g.id)} />
        {e.m !== "minecraft" && <><h2>Navigation</h2><ItemNavigation i={i} />
        <p className="tags cats">Categories: <a className={"chip r-" + e.r} href={"#/items?rarity=" + e.r}>{cap(e.r)}</a><a className="chip" href={"#/items?type=" + encodeURIComponent(e.t)}>{e.t}</a><a className="chip" href={"#/items?mod=" + e.m}>{MODS[e.m][0]}</a></p></>}
      </div>
    </div>
  </main></Here>;
}

// ============================================================ upgrades
function Chain({ c: [name, text, l], now }) {
  return <section className="chain"><h2>{now ? "Next steps: " + name.toLowerCase() : name}</h2>{text && <p className="note">{text}</p>}
    <ol>{l.map((i, k) => <li key={i} className={i === now ? "now" : ""}>
      <Slot i={i} size={40} /><div><a href={"#" + path(i)} className={"r-" + items[i].r}>{items[i].n}</a>{stats(i).slice(0, 3).map(s => <small key={s[0]}>{cap(s[0])} <b>{s[1]}</b></small>)}
        {k > 0 && (makes.get(i) || []).some(n => recipes[n].in.some(x => x.o?.includes(l[k - 1]))) && <small className="from">made from the one before</small>}</div>
    </li>)}</ol></section>;
}
function Upgrades() {
  useTitle("Upgrades");
  return <main id="upgrades"><h1>Upgrades</h1><p className="lead">What to go for next, weakest first. You craft each one on its own, unless it says it's made from the one before.</p>
    {CHAINS.map(([g, l]) => <section key={g}><h2 className="over">{g}</h2>{l.map(c => <Chain key={c[0]} c={c} />)}</section>)}</main>;
}

// ============================================================ stats
function Stats() {
  useTitle("Stats");
  const from = name => {
    const k = name.toLowerCase();
    return all.flatMap(i => stats(i).filter(([s]) => s === k || s === k + " at level 100").map(([s, v]) => [i, s === k ? v : v + " as a level 100 pet"]))
      .sort((a, b) => parseFloat(b[1].replace(/[^\d.]/g, "")) - parseFloat(a[1].replace(/[^\d.]/g, "")));
  };
  return <main><h1>Stats</h1><p className="lead">Every Frontier stat, including the ones the menu in game doesn't show.</p>
    {STATS.map(([name, hidden, text, more]) => {
      const list = from(name), rest = [...more, ...meta.gear[name.toLowerCase()] || []];
      return <section key={name}><h2><a href={"#/wiki/stat/" + name.toLowerCase().replace(/ /g, "_")}>{name}</a> {hidden && <small>hidden</small>}</h2><p><Words t={text} /></p>
        {rest.length > 0 && <ul>{rest.map(t => <li key={t}><Words t={t} /></li>)}</ul>}
        {name === "Health Regen" && <><p>Healing it makes stronger:</p><ul>{HEALERS.map(([id, t]) => <li key={t}>{id && <a href={"#" + path("techron_frontier:" + id)}>{items["techron_frontier:" + id].n}: </a>}{t}</li>)}</ul></>}
        {list.length > 0 && <details className="fold"><summary>{list.length} item{list.length > 1 && "s"} with it</summary><div className="rows">{list.map(([i, v]) => <Row key={i} i={i} note={v} />)}</div></details>}
      </section>;
    })}
  </main>;
}

// ============================================================ paths
function Paths({ at }) {
  const p = PATHS.find(p => p.id === at), tips = l => <Steps l={l.map(([t, x]) => [t, x, []])} />;
  useTitle(p ? p.title + " path" : "Paths");
  if (!p) return <main id="paths"><h1>Paths</h1><p className="lead">Want to be really good at one thing? Pick it. You see what to get first, what comes after, and what good players do. Brand new? <a href="#/guide">Read a guide</a> first.</p>
    <div className="cards">{PATHS.map(p => <a key={p.id} className="card" href={"#/paths/" + p.id}><Icon i={pathIcon(p)} s={44} /><span><b>{p.title}</b><small>{p.lead}</small></span></a>)}</div></main>;
  return <main id="paths"><p className="crumbs"><a href="#/paths">Paths</a></p><h1>{p.title}</h1><p className="lead">{p.lead}</p>
    <h2>What to get, in order</h2><Steps l={p.goals} />
    <h2>Good to know</h2>{tips(p.metas)}
    <h2>Small tricks</h2>{tips(p.tricks)}
    <h2>Other paths</h2><p className="tags">{PATHS.filter(x => x !== p).map(x => <a key={x.id} className="chip" href={"#/paths/" + x.id}>{x.title}</a>)}</p>
  </main>;
}

// ============================================================ guide
function Steps({ l, from = 0 }) {
  return <ol className="steps">{l.map(([t, text, slots, re], k) => { const r = meta.research[re]; return <li key={t}><i>{from + k + 1}</i><div><h3>{t}{r?.rp ? <a className="rp" href={"#/research/" + re}>{r.rp} RP</a> : null}</h3><p><Text t={text} />{re === "reactors" && <> <a href="#/reactor">How to run it</a></>}</p>{slots.length > 0 && <div className="slots">{slots.map(i => <Slot key={i} i={i} size={36} />)}</div>}</div></li>; })}</ol>;
}
const GUIDE = Object.fromEntries(GUIDES.map(g => [g.id, g]));
// a guide named in a text becomes a link to it. one-word titles are left alone, they're normal words too
const LINKS = Object.fromEntries([...GUIDES.filter(g => g.title.split(" ").length > 2).map(g => [g.title, "/guide/" + g.id]), ["Power page", "/power"], ["Origins page", "/origins"], ["Chemistry page", "/chemistry"], ["Research page", "/research"]]);
const NAMED = new RegExp("(" + Object.keys(LINKS).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")");
const Text = ({ t }) => t.split(NAMED).map((x, k) => k % 2 ? <a key={k} href={"#" + LINKS[x]}>{x}</a> : x && <Words key={k} t={x} />);
const GuideCard = ({ g }) => <a className="card" href={"#/guide/" + g.id}><Icon i={g.icon} s={44} /><span><b>{g.title}</b><small>{g.lead}</small></span></a>;
const slug = t => "group-" + t.toLowerCase().replace(/ /g, "-");
function Guides({ at }) {
  useTitle("Guides");
  useJump(at);
  return <main id="guide"><h1>Guides</h1><p className="lead">Short steps in simple words. Pick what you want to do. Point at any item to see what it is, click it to see how it's made. A strange word? <a href="#/guide/words">Look it up</a>.</p>
    <div className="toc">{GROUPS.map(([g]) => <a key={g} className="chip" href={"#/guide/" + slug(g)}>{g}</a>)}</div>
    {GROUPS.map(([g, about]) => <section key={g} id={slug(g)}><h2>{g}</h2><p className="note">{about}</p><div className="cards">{GUIDES.filter(x => x.group === g).map(x => <GuideCard key={x.id} g={x} />)}{g === "Nuclear and space" && <a className="card" href="#/reactor"><Icon i="techron_nuclear:control_rod" s={44} /><span><b>How to run a reactor</b><small>For one that's already built: start it, keep it cool, stop it.</small></span></a>}</div></section>)}
  </main>;
}
function GuidePage({ g }) {
  useTitle(g.title);
  const near = GUIDES.filter(x => x.group === g.group), n = near.indexOf(g), next = g.next ? g.next.map(k => GUIDE[k]) : [near[n + 1], near[n + 2], near[0]].filter(x => x && x !== g).slice(0, 2);
  const rp = [...new Set((g.steps || []).map(x => x[3]).filter(Boolean))].reduce((s, k) => s + meta.research[k].rp, 0);
  return <main id="guide"><p className="crumbs"><a href="#/guide">Guides</a> / <a href={"#/guide/" + slug(g.group)}>{g.group}</a></p>
    <h1 className="big"><Icon i={g.icon} s={52} />{g.title}</h1><p className="lead"><Text t={g.lead} /></p>
    {g.need && <section><h2>What you need</h2><div className="slots">{g.need.map(i => <Slot key={i} i={i} size={36} />)}</div></section>}
    {g.steps && <section><h2>Step by step {rp > 0 && <small>{rp} RP to unlock all of it</small>}</h2><Steps l={g.steps} /></section>}
    {g.rows && <div className="rows words">{g.rows.map(([a, b]) => <div className="row" key={a}><div><b>{a}</b><small><Text t={b} /></small></div></div>)}</div>}
    {g.wrong && <section><h2>Stuck?</h2><div className="rows words">{g.wrong.map(([a, b]) => <div className="row" key={a}><div><b>{a}</b><small><Text t={b} /></small></div></div>)}</div></section>}
    <section><h2>Read next</h2><div className="cards">{next.map(x => <GuideCard key={x.id} g={x} />)}</div></section>
  </main>;
}

// ============================================================ power
const Num = ({ i, v, small, note }) => <div className="row"><Slot i={i} size={32} /><a href={"#" + path(i)}><b>{items[i].n}</b>{note && <small>{note}</small>}</a><span className="num"><b>{v}</b>{small && <small>{small}</small>}</span></div>;
function Power({ at }) {
  useTitle("Power");
  useJump(at);
  const jt = n => typeof n === "string" ? n : fmt(n) + " J/t";
  return <main id="power"><h1>Power</h1><p className="lead">How much everything needs, how much everything makes, and what your cable can take. No power yet? <a href="#/guide/electricity">Get electricity fast</a>.</p>
    <div className="toc">{[["needs", "What needs power"], ["makes", "What makes power"], ["stores", "Batteries"], ["wires", "Cables"]].map(([k, t]) => <a key={k} className="chip" href={"#/power/" + k}>{t}</a>)}</div>
    <section><h2>In 20 seconds</h2><ul>
      <li><b>J/t</b> is how much power flows. Add up what your machines need. Make at least that much. Done.</li>
      <li>FE is the same as J. 1 FE is 1 J.</li>
      <li>Not enough power? Nothing breaks. Machines just wait and go slower.</li>
      <li>Machines only use power while they work.</li>
    </ul></section>
    <section id="needs"><h2>What needs power</h2>{NEEDS.map(([t, about, l]) => <div key={t}><h3>{t}</h3>{about && <p className="note">{about}</p>}<div className="rows duo">{l.map(([i, n, note]) => <Num key={i} i={i} v={jt(n)} small={typeof n === "string" ? "each time" : null} note={note} />)}</div></div>)}
      <p className="note">The kitchen needs no power at all. Season machines take whatever your cable has left over, so they work better on a strong line.</p></section>
    <section id="makes"><h2>What makes power</h2><p className="note">You can put all of them on one cable. They add up.</p><div className="rows duo">{MAKES.map(([i, n, v, note]) => <Num key={i} i={i} v={n ? (n === 3800 ? "about " : "") + jt(n) : "40 J a turn"} small={v ? v + " V" : null} note={note} />)}</div></section>
    <section id="stores"><h2>Batteries</h2><p className="note">They fill when there's power left over and give it back when there isn't enough.</p><div className="rows duo">{STORES.map(([i, j, a, b, v]) => <Num key={i} i={i} v={j >= 1e6 ? j / 1e6 + " million J" : fmt(j) + " J"} small={v + " V"} note={`Fills with up to ${fmt(a)} J/t, gives up to ${fmt(b)} J/t`} />)}</div></section>
    <section id="wires"><h2>Cables</h2><p className="note">How many J/t fit through. More volts, more power through the same cable. Too much and the line switches off for 5 seconds. The weakest cable on the line decides.</p>
      <div className="table"><table><thead><tr><th scope="col">Cable</th>{VOLTS.map(v => <th scope="col" key={v}>{v} V</th>)}</tr></thead><tbody>{WIRES.map(([i, a]) => <tr key={i}><th scope="row"><a href={"#" + path(i)}>{items[i].n}</a><small>{fmt(a)} A</small></th>{VOLTS.map(v => <td key={v}>{fmt(carries(a, v))}</td>)}</tr>)}</tbody></table></div></section>
  </main>;
}

function Origins({ at }) {
  useTitle("Origins");
  useJump(at);
  const mirror = "techron_origins:origin_mirror";
  return <main id="origins"><h1>Origins</h1><p className="lead">Your origin is who you are. Each one is good at something, a bit bad at something else, and has one special ability. None of them is the best, so take the one you like.</p>
    <section><h2>How it works</h2><ul>
      <li>The game asks you when you join. The first one is free. You can also say no and have none.</li>
      <li>Press <kbd>X</kbd> to use your ability. You can change the key in the controls.</li>
      <li>Then it has to rest. The bottom right corner of your screen counts the seconds. When it shows the key again, it's ready.</li>
      <li>You keep your origin when you die.</li>
      <li>Abilities that hurt work on monsters, and on players where you can fight them. Where fighting is off, nothing happens to anybody.</li>
    </ul></section>
    <section><h2>Which one is for me?</h2><div className="cards">{ORIGINS.map(o => <a key={o.id} className="card" href={"#/origins/" + o.id}><Face o={o} /><span><b>{o.title}</b><small>{o.pick}</small></span></a>)}</div></section>
    <section><h2>All of them</h2>{ORIGINS.map(o => <article key={o.id} id={o.id} style={{ "--o": o.light }}>
      <header><Face o={o} s={64} /><div><h3><a href={"#/wiki/origin/" + o.id}>{o.title}</a></h3><p className="note">{o.line}</p></div></header>
      <dl>
        <dt>Good</dt><dd>{o.good.map(x => <p key={x}><Words t={x} /></p>)}</dd>
        <dt>Bad</dt><dd><Words t={o.bad} /></dd>
        {o.power && <><dt>Ability</dt><dd><b>{o.power}</b> <small>every {o.rest} seconds</small><p><Words t={o.does} /></p></dd></>}
        <dt>Tips</dt><dd>{o.tips.map(x => <p key={x}><Words t={x} /></p>)}</dd>
      </dl></article>)}</section>
    <section id="change"><h2>Change your origin</h2><p className="note">You need an Origin Mirror. Hold it, right-click and pick somebody else. The mirror is used up. Only looking is free, and so is your first pick after No Origin.</p>
      {makes.get(mirror).map(n => <Recipe key={n} r={recipes[n]} />)}</section>
  </main>;
}

function RunReactor({ at }) {
  useTitle("How to run a reactor");
  useJump(at);
  return <main id="guide"><h1>How to run a reactor</h1><p className="lead">For a reactor that's already built. In game, press Guide on the reactor's screen: it reads the gauges and shows the next step, every time you run it. Not built yet? <a href="#/guide/reactor">Start here</a>.</p>
    <div className="toc">{RUN.map(([t, id]) => <a key={id} className="chip" href={"#/reactor/" + id}>{t}</a>)}<a className="chip" href="#/reactor/fix">When something goes wrong</a></div>
    {RUN.map(([t, id, lead, l]) => <section key={id} id={id}><h2>{t}</h2><p className="lead">{lead}</p><Steps l={l} /></section>)}
    <section id="fix"><h2>When something goes wrong</h2><Steps l={FIX.map(([t, x]) => [t, x, []])} /></section>
  </main>;
}

// ============================================================ research
function Research({ id }) {
  useTitle(meta.research[id]?.n ? cap(meta.research[id].n) : "Research");
  const R = meta.research, [tab, setTab] = useState(R[id]?.tab || "field_work");
  useEffect(() => { if (R[id]) setTab(R[id].tab); }, [id]);
  const view = useRef(null), panel = useRef(null);
  const { pos, w, h, ids } = useMemo(() => {
    const ids = Object.keys(R).filter(k => R[k].tab === tab).sort((a, b) => R[a].o - R[b].o), depth = {}, rows = {}, pos = {};
    const d = k => depth[k] ??= Math.max(0, ...R[k].p.filter(p => R[p]?.tab === tab).map(p => d(p) + 1));
    ids.forEach(d);
    const cols = Math.max(0, ...ids.map(k => depth[k])) + 1;
    for (let c = 0; c < cols; c++) {
      const l = ids.filter(k => depth[k] === c);
      const want = k => { const p = R[k].p.filter(x => pos[x]); return p.length ? p.reduce((s, x) => s + pos[x][1], 0) / p.length : 0; };
      l.sort((a, b) => want(a) - want(b));
      let y = -1;
      l.forEach(k => { y = Math.max(y + 1, Math.round(want(k))); pos[k] = [c, y]; rows[c] = y; });
    }
    return { pos, ids, w: cols * 196, h: (Math.max(0, ...Object.values(rows)) + 1) * 78 };
  }, [tab]);
  const at = R[id] || null;
  useEffect(() => { if (id && pos[id] && view.current) { view.current.scrollTo({ left: pos[id][0] * 196 - 80, behavior: "smooth" }); if (innerWidth < 900) panel.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); } }, [id, pos]);
  const total = Object.values(R).reduce((s, r) => s + r.rp, 0);
  return <main id="research"><h1>Research</h1><p className="lead">Unlocked in the Scientist's Journal with research points. The whole tree costs {fmt(total)} RP. You earn them from xp and milestones.</p>
    <Seg label="Part of the tree" value={tab} set={t => { setTab(t); if (at && at.tab !== t) go("/research"); }} options={[["field_work", "Field work"], ["industry", "Industry"], ["nuclear", "Nuclear"], ["materials", "Materials"], ["milestones", "Milestones"]]} />
    {tab === "milestones" ? <div className="rows ms">{Object.entries(meta.milestones).sort((a, b) => a[1].o - b[1].o).map(([k, m]) => <div className="row" key={k}><Slot i={m.icon} size={32} /><div><b><a href={"#/wiki/milestone/" + k}>{cap(m.n)}</a></b><small><Words t={say(m.d)} /></small></div><span className="rp">+{m.rp} RP</span></div>)}</div>
      : tab === "materials" ? <div className="cards">{ids.map(k => { const [n, mass, col, melt] = meta.elements[R[k].el]; return <div className="card el" key={k}><i style={{ "--c": col }}>{cap(R[k].el)}</i><span><b><a href={researchPath(k)}>{cap(R[k].n)}</a></b><small><Words t={say(R[k].d)} /></small><small className="q">{say(R[k].q)}</small></span><em>{mass} g/mol<br />{melt > 3500 ? "won't melt here" : `melts at ${Math.round(melt)} °C`}</em></div>; })}</div>
        : <div className="treebox"><div className="tree" ref={view} tabIndex="0" aria-label="Research tree"><div style={{ width: w, height: h }}>
          <svg width={w} height={h} aria-hidden="true">{ids.flatMap(k => R[k].p.filter(p => pos[p]).map(p => { const [a, b] = pos[p], [c, d] = pos[k], x0 = a * 196 + 176, y0 = b * 78 + 30, x1 = c * 196, y1 = d * 78 + 30, m = (x0 + x1) / 2; return <path key={p + k} className={id === k || id === p ? "lit" : ""} d={`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`} />; }))}</svg>
          {ids.map(k => <a key={k} href={"#/research/" + k} className={"node" + (k === id ? " on" : "")} style={{ left: pos[k][0] * 196, top: pos[k][1] * 78 }}><Icon i={R[k].icon} s={34} /><span><b>{cap(R[k].n)}</b><small>{R[k].rp ? R[k].rp + " RP" : "Free"}</small></span></a>)}
        </div></div>
          <div className="panel" ref={panel}>{at && at.tab === tab ? <Entry r={at} id={id} /> : <p className="note">Pick a box to see what it unlocks.</p>}</div></div>}
  </main>;
}
function Entry({ r, id }) {
  const R = meta.research, ms = meta.milestones[r.ms];
  return <><h2><Icon i={r.icon} s={36} />{cap(r.n)}</h2>{r.q && <p className="quote">{say(r.q)}</p>}
    <p className="facts">{r.rp ? r.rp + " RP" : "Free"}{r.p.length > 0 && <> · needs {r.p.map((p, k) => <span key={p}>{k > 0 && ", "}<a href={"#/research/" + p}>{R[p].n}</a></span>)}</>}{ms && <> · milestone: {ms.n} ({ms.d.replace(/\.$/, "")})</>}</p>
    {r.u.length > 0 && <><h3>Unlocks</h3><div className="slots">{r.u.filter(i => items[i]).map(i => <Slot key={i} i={i} size={32} />)}</div></>}
    <div className="prose">{r.d.split("\n").filter(Boolean).map((p, k) => <p key={k}><Words t={say(p)} /></p>)}</div><p><a href={researchPath(id)}>Open its own page</a></p></>;
}

// ============================================================ chemistry
const HAZ = { toxic: "☠ Toxic", corrosive: "⚠ Corrosive", oxidiser: "◎ Oxidiser", flammable: "♨ Flammable", harmful: "! Harmful", irritant: "! Irritant", water: "≈ Reacts with water", asphyxiant: "○ Asphyxiant in a closed room", "water life": "✿ Harmful to water life" };
function Substance({ f, s: [n, mass, use, fact, hz], to }) {
  const lines = [`§8${pretty(f)}`, "", `§7✦ §fMolar mass§7: §f${mass.toFixed(2)} g/mol`, "", use && `§6Uses: §7${cap(use)}.`, fact && `§8§o${cap(fact)}`, "", hz.length ? "§cHazards: " + hz.map(h => HAZ[h] || h).join(" · ") : "§aHazards: None to speak of"].filter(l => l !== undefined && l !== null && l !== false);
  const card = () => <div className="lore"><p className="name">{cap(n)}</p>{lines.map((l, k) => l ? <p key={k}><Mc text={l} /></p> : <p key={k} className="gap" />)}</div>;
  const tip = useTip(card, to, n), Tag = to ? "a" : "button";
  return <Tag className="sub" href={to && "#" + to} {...tip}><b>{pretty(f)}</b><small>{cap(n)}</small></Tag>;
}
// how each thing gets on the shelf. "start" is sold from day one, "pull" comes out of an item, "make" needs a reaction
const HOW = { start: ["From the start", "#8d96a5"], pull: ["Atom Synthesizer", "#64a8ff"], make: ["Reaction", "#7fd98f"] };
const howTo = (u, k) => u.start.includes(k) ? "start" : k in u.best ? "make" : "pull";
const named = (c, k) => cap(c.unlock.shelf[k]?.[0] || c.substances[k]?.[0] || (k === "H2O" ? "water" : pretty(k)));
const Chem = ({ c, k }) => c.unlock.shelf[k] || c.substances[k] ? <a href={"#/chemistry/" + encodeURIComponent(k)}>{named(c, k)}</a> : <>{named(c, k)}</>;
function Shelf({ c, q }) {
  const u = c.unlock, l = Object.entries(u.shelf).filter(([k, [n]]) => !q || k.toLowerCase().includes(q) || n.includes(q));
  const part = (t, l) => l.length > 0 && <section><h2>{t}<small> {l.length}</small></h2><div className="subs">{l.map(([k, [n]]) => <a key={k} className="sub" href={"#/chemistry/" + encodeURIComponent(k)} style={{ "--how": HOW[howTo(u, k)][1] }}><b>{pretty(k)}</b><small>{cap(n)}</small></a>)}</div></section>;
  return <><p className="key">{Object.values(HOW).map(([t, col]) => <span key={t}><i style={{ background: col }} />{t}</span>)}</p>{part("Elements", l.filter(x => x[1][1]))}{part("Compounds", l.filter(x => !x[1][1]))}{!l.length && <p className="empty">Nothing matches. Try a name or a formula.</p>}</>;
}
function Rx({ c, n, step }) {
  const r = c.reactions[n], io = c.unlock.io[n];
  return <div className="row rx"><span className="no">{step || r[4] || ""}</span><div><b>{r[0]}</b><small>{say([r[2] === "mix" ? "just mix" : r[2], r[3]].filter(Boolean).join(". "))}</small>
    <small>Put in {io[0].map((k, x) => <span key={k}>{x > 0 && (x === io[0].length - 1 ? " and " : ", ")}<Chem c={c} k={k} /></span>)}</small></div><a className="ver" href={"#/reaction/" + encodeURIComponent(r[5])}>Open</a></div>;
}
function Unlock({ k }) {
  const c = useChem(), u = c?.unlock, sold = u?.shelf[k], it = sold || (c?.substances[k] && [c.substances[k][0], 0]), [more, setMore] = useState(false);
  useTitle(it ? cap(it[0]) : "Chemistry");
  if (!c) return <main><p className="note">Loading.</p></main>;
  if (!it) return <main id="chemistry"><h1>That isn't on the shelf</h1><p className="lead">Look through <a href="#/chemistry">every element and compound</a>.</p></main>;
  const from = u.extract.filter(e => e[1].includes(k)), all = Object.keys(u.io).filter(n => u.io[n][1].includes(k) && !u.io[n][0].includes(k)).sort((a, b) => (+b === u.best[k]) - (+a === u.best[k]) || u.io[a][0].length - u.io[b][0].length);
  const uses = Object.keys(u.io).filter(n => u.io[n][0].includes(k)), gives = [...new Set(uses.flatMap(n => u.io[n][1]))].filter(x => u.shelf[x] && x !== k);
  // the whole way, first thing first: what to pull out of items, then each reaction in order
  const steps = [], base = [], seen = new Set();
  const walk = x => { if (seen.has(x) || x === "H2O") return; seen.add(x); const n = u.best[x]; if (n === undefined) return void base.push(x); u.io[n][0].forEach(walk); if (!steps.includes(n)) steps.push(n); };
  walk(k);
  const info = c.substances[k], how = sold ? howTo(u, k) : k in u.best ? "lab" : "never", nuclear = /^(Fe|Cu|Sn|Zn|Pb|Ag|Au|Mg|Al|Si|C)$/.test(k);
  return <main id="chemistry"><p className="crumbs"><a href="#/chemistry">Chemistry</a> / {it[1] ? "Element " + it[1] : "Compound"}</p>
    <h1>{cap(it[0])} <span className="formula">{pretty(k)}</span></h1>
    <p className="lead">{how === "lab" ? "You make it in the lab. The stocking panel doesn't sell it." : how === "never" ? "The lab can't make it. It only turns up in the reactions of the handbook." : how === "start" ? "Nothing to unlock: the supplier sells it from the start." : k === "C" ? "Put a diamond, coal or wood in an Atom Synthesizer. A diamond gives 4 bunches every time, coal and wood 1. The stocking panel never sells it." : nuclear && how === "pull" ? "Get it from ore, as below. The Atom Synthesizer gives no sample of it and the stocking panel never sells it." : how === "pull" ? "Put one of the items below in an Atom Synthesizer. After that, the stocking panel sells it." : "It's in no item, so make it once in the lab. After that, the stocking panel sells it."}{info?.[2] && " Used for " + info[2].replace(/\.$/, "") + "."}</p>
    {info && <dl className="chemfacts"><div><dt>Formula</dt><dd>{pretty(k)}</dd></div><div><dt>Molar mass</dt><dd>{info[1].toFixed(2)} g/mol</dd></div><div><dt>Hazards</dt><dd>{info[4].length ? info[4].map((h, n) => <span key={h}>{n > 0 && ", "}<a href={"#/wiki/hazard/" + h.replace(" ", "_")}>{HAZ[h] || h}</a></span>) : "None to speak of"}</dd></div></dl>}
    {info?.[3] && <p className="quote">{cap(info[3])}</p>}
    {from.length > 0 && <section><h2>In an Atom Synthesizer</h2><div className="rows">{from.map(e => <div className="row" key={e[2]}><div className="slots">{e[0].slice(0, 6).map(i => <Slot key={i} i={i} size={32} />)}</div><div><b>{e[0].slice(0, 6).map(i => items[i].n).join(", ")}{e[0].length > 6 && ` and ${e[0].length - 6} more`}</b><small>{say(e[2])}</small><small>Gives {e[1].map((x, n) => <span key={x}>{n > 0 && ", "}<Chem c={c} k={x} /></span>)}</small></div></div>)}</div></section>}
    {nuclear && <section><h2>From ore</h2><p className="note">Techron: Nuclear's ore washer makes {it[0]} dust. Fill an empty jar with it.</p></section>}
    {(how === "make" || how === "lab") && <section><h2>The quickest way, from nothing</h2><div className="rows">
      {base.length > 0 && <div className="row rx"><span className="no">1</span><div><b>Get these first</b><small>{base.map((x, n) => <span key={x}>{n > 0 && ", "}<Chem c={c} k={x} /> ({u.start.includes(x) ? "sold from the start" : "Atom Synthesizer"})</span>)}</small></div></div>}
      {steps.map((n, x) => <Rx key={n} c={c} n={n} step={x + (base.length ? 2 : 1)} />)}</div></section>}
    {all.length > 0 && <section><h2>{how === "make" || !sold ? "Every reaction that makes it" : "Or by reaction"}<small> {all.length}</small></h2><div className="rows">{(more ? all : all.slice(0, 8)).map(n => <Rx key={n} c={c} n={n} />)}</div>{all.length > 8 && !more && <button className="quiet" onClick={() => setMore(true)}>Show all {all.length}</button>}</section>}
    {uses.length > 0 && <section><h2>Reactions that use it<small> {uses.length}</small></h2><div className="rows">{uses.slice(0, 8).map(n => <Rx key={n} c={c} n={n} />)}</div>{uses.length > 8 && <details className="fold"><summary>Show {uses.length - 8} more</summary><div className="rows">{uses.slice(8).map(n => <Rx key={n} c={c} n={n} />)}</div></details>}</section>}
    {gives.length > 0 && <section><h2>It helps to make</h2><div className="subs">{gives.slice(0, 24).map(x => c.substances[x] ? <Substance key={x} f={x} s={c.substances[x]} to={"/chemistry/" + encodeURIComponent(x)} /> : <a key={x} className="sub" href={"#/chemistry/" + encodeURIComponent(x)}><b>{pretty(x)}</b><small>{named(c, x)}</small></a>)}</div></section>}
  </main>;
}
function Reaction({ id }) {
  const c = useChem(), n = c ? c.reactions.findIndex(r => r[5] === id) : -1, r = c?.reactions[n];
  useTitle(r ? r[0] : "Reaction");
  if (!c) return <main><p className="note">Loading.</p></main>;
  if (!r) return <main id="chemistry"><h1>That reaction isn't here</h1><p className="lead">Look through <a href="#/chemistry">all of them</a>.</p></main>;
  const io = c.unlock.io[n], same = c.reactions.map((_, x) => x).filter(x => x !== n && c.unlock.io[x]?.[0].some(k => k !== "H2O" && io[0].includes(k)) && c.reactions[x][1] === r[1]).slice(0, 12);
  const list = (t, l) => <section><h2>{t}</h2><div className="subs">{l.map(k => c.substances[k] ? <Substance key={k} f={k} s={c.substances[k]} to={"/chemistry/" + encodeURIComponent(k)} /> : <span key={k} className="sub"><b>{pretty(k)}</b><small>{named(c, k)}</small></span>)}</div></section>;
  return <main id="chemistry"><p className="crumbs"><a href="#/chemistry">Chemistry</a> / Reactions</p><h1>{r[0]}</h1>
    <p className="lead">A reaction{r[4] ? `, number ${r[4]} of the 300 experiments in the recipe book` : ""}. Its kind: {r[1]}.</p>
    <dl className="chemfacts"><div><dt>Kind</dt><dd>{cap(r[1])}</dd></div><div><dt>How to start it</dt><dd>{!r[2] || r[2] === "mix" ? "Just mix" : say(r[2])}</dd></div>{r[4] > 0 && <div><dt>Experiment</dt><dd>{r[4]}</dd></div>}</dl>
    {r[3] && <section><h2>What you see</h2><p>{say(r[3])}</p></section>}
    {io && list("Put in", io[0])}{io && list("What comes out", io[1])}
    {same.length > 0 && <section><h2>More like it</h2><div className="rows">{same.map(x => <Rx key={x} c={c} n={x} />)}</div></section>}
  </main>;
}
function Chemistry() {
  useTitle("Chemistry");
  const c = useChem(), [tab, setTab] = useState("un"), [q, setQ] = useState(""), [cat, setCat] = useState(""), [n, setN] = useState(80);
  useEffect(() => setN(80), [q, cat, tab]);
  const cats = useMemo(() => c ? [...c.reactions.reduce((m, r) => m.set(r[1], (m.get(r[1]) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1]) : [], [c]);
  const t = q.toLowerCase().trim(), T = [...t].map(d => "₀₁₂₃₄₅₆₇₈₉"[d] || d).join("");
  const rx = c ? c.reactions.filter(r => (!cat || r[1] === cat) && (!t || r[0].toLowerCase().includes(T) || r[3].toLowerCase().includes(t) || r[1].includes(t))).sort((a, b) => (a[4] || 999) - (b[4] || 999)) : [];
  const su = c ? Object.entries(c.substances).filter(([f, s]) => !t || f.toLowerCase().includes(t) || s[0].toLowerCase().includes(t)) : [];
  const chemCraft = recipes.filter(r => r.k === "chemistry");
  return <main id="chemistry"><h1>Chemistry</h1><p className="lead">Every reaction works with real amounts. Pick anything to see how to unlock it.</p>
    <Seg label="What to look at" value={tab} set={setTab} options={[["un", "How to unlock"], ["rx", "Reactions"], ["su", "Substances"], ["cr", "Crafts"]]} />
    {!c ? <p className="note">Loading.</p> : tab === "cr" ? <><p className="note">You make these by hand in the lab: weigh the chemicals into a dish or beaker, heat it if it says so, then right-click it with the item.</p>{chemCraft.map((r, k) => <Recipe key={k} r={r} names={c.substances} />)}</> : <>
      <div className="line"><input type="search" value={q} placeholder={tab === "rx" ? "NaCl, blue, fizzes" : "Name or formula"} aria-label="Filter" spellCheck="false" onChange={e => setQ(e.target.value)} />
        {tab === "rx" && <select aria-label="Kind of reaction" value={cat} onChange={e => setCat(e.target.value)}><option value="">Every kind</option>{cats.map(([k, v]) => <option key={k} value={k}>{cap(k)} ({v})</option>)}</select>}
        {tab !== "un" && <span className="note">{fmt(tab === "rx" ? rx.length : su.length)}</span>}</div>
      {tab === "rx" && <p className="note">A number means it's one of the 300 experiments in the recipe book.</p>}
      {tab === "un" ? <Shelf c={c} q={t} /> : tab === "rx" ? <div className="rows">{rx.slice(0, n).map((r, k) => <div className="row rx" key={r[0] + k}><span className="no">{r[4] || ""}</span><div><b><a href={"#/reaction/" + encodeURIComponent(r[5])}>{r[0]}</a></b><small>{say([r[2] === "mix" ? "just mix" : r[2], r[3]].filter(Boolean).join(". "))}</small></div><span className="ver">{r[1]}</span></div>)}</div>
        : <div className="subs">{su.slice(0, n * 5).map(([f, s]) => <Substance key={f} f={f} s={s} to={"/chemistry/" + encodeURIComponent(f)} />)}</div>}
      {tab === "rx" && rx.length > n && <button className="quiet" onClick={() => setN(n + 200)}>Show more</button>}
      {tab !== "un" && (tab === "rx" ? rx : su).length === 0 && <p className="empty">Nothing matches. Try a formula or a colour.</p>}
    </>}
  </main>;
}

// ============================================================ the page
function App() {
  const at = useRoute(), [p, query] = at.split("?"), s = p.split("/").filter(Boolean), id = s[0] === "item" ? fromPath(s[1], s[2]) : null, page = s[0] || "home";
  const jumps = page === "power" || page === "origins" || page === "reactor" || page === "guide" && !!s[1] && !GUIDE[s[1]], where = jumps || page === "research" ? page : p;
  useEffect(() => { if (!(jumps && s[1])) scrollTo(0, 0); }, [where]);
  useEffect(() => {
    const wide = innerWidth > 900, home = page === "home";
    [Reactor.x, Reactor.y, Reactor.size, Reactor.dim] = home ? (wide ? [.74, .47, 1.05, 1] : [.5, .16, .9, .55]) : [.95, .98, 1.5, .25];
    Reactor.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    Reactor.asleep = false; Reactor.wake(); Reactor.pulse(.5);
    // away from home it settles and stops, so long pages scroll smoothly and phones stay cool
    const t = home ? 0 : setTimeout(() => { Reactor.asleep = true; }, 2600);
    return () => clearTimeout(t);
  }, [page]);
  return <TipProvider><Bar at={p} />
    {page === "home" ? <Home /> : page === "items" ? <Items query={query || ""} /> : id && items[id] ? <Item key={id} i={id} /> : page === "wiki" && (!s[1] || KIND[s[1]]) && (!s[2] || pages[s[1] + "/" + s[2]]) ? (s[2] ? <Topic key={p} id={s[1] + "/" + s[2]} /> : <Everything kind={s[1]} />) : page === "reaction" ? <Reaction key={s[1]} id={s[1]} /> : page === "guide" ? (GUIDE[s[1]] ? <GuidePage key={s[1]} g={GUIDE[s[1]]} /> : <Guides at={s[1]} />) : page === "power" ? <Power at={s[1]} /> : page === "origins" ? <Origins at={s[1]} /> : page === "reactor" ? <RunReactor at={s[1]} /> : page === "research" ? <Research id={s[1]} /> : page === "upgrades" ? <Upgrades /> : page === "download" ? <Download /> : page === "stats" ? <Stats /> : page === "paths" ? <Paths at={s[1]} /> : page === "chemistry" ? (s[1] ? <Unlock key={s[1]} k={s[1]} /> : <Chemistry />)
      : <main><h1>That page isn't here</h1><p className="lead">It may have been renamed. Search for it, or go through <a href="#/wiki">all pages</a>.</p></main>}
    <footer><p>Made from the mods themselves: {Object.entries(meta.versions).map(([m, v]) => `${m} ${v}`).join(", ")}.</p><p>By kami. Not an official Minecraft product, and not approved by or associated with Mojang or Microsoft.</p></footer>
  </TipProvider>;
}
createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
