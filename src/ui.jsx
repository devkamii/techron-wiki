import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { items, link, meta, pages, SHEETS, STATION, path, plain } from "./data.js";
import { ORIGINS } from "./origins.js";
import faces from "./faces.png";

// ---- where we are. the address after # is the page, so github pages never has to know about it
// (vite build --mode preview keeps it in memory, for places that don't allow that)
const PREVIEW = import.meta.env.MODE === "preview";
let mem = "/";
const read = () => { if (PREVIEW) return mem; try { return decodeURI(location.hash.slice(1)) || "/"; } catch { return "/"; } };
const moved = () => dispatchEvent(new HashChangeEvent("hashchange"));
if (PREVIEW) addEventListener("click", e => { const a = e.target.closest?.('a[href^="#/"]'); if (a) { e.preventDefault(); if (!e.cardShown) go(a.getAttribute("href").slice(1)); } });
/** changes the address without a new step in the history. */
export const swap = to => { if (PREVIEW) mem = to; else history.replaceState(null, "", "#" + to); moved(); };
export function useRoute() {
  const [at, set] = useState(read);
  useEffect(() => { const f = () => set(read()); addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  return at;
}
export function go(to) { if (PREVIEW) { mem = decodeURI(to); moved(); } else location.hash = to; }

// ---- the logo, drawn as strokes
const LETTERS = ["M0 0H4M2 0V6", "M4 0H0V6H4M0 3H3", "M4 0H1L0 1V5L1 6H4", "M0 0V6M4 0V6M0 3H4", "M0 6V0H3L4 1V2L3 3H0M2 3L4 6", "M1 0H3L4 1V5L3 6H1L0 5V1Z", "M0 6V0L4 6V0"];
export const Logo = ({ cls }) => <svg className={cls} viewBox="-1 -1 42 8" role="img" aria-label="Techron">
  {LETTERS.flatMap((d, i) => d.split("M").filter(Boolean).map((p, k) => <path key={i + "." + k} d={"M" + p} transform={`translate(${i * 6})`} pathLength="1" style={{ "--d": i * .07 + .1 + "s" }} />))}
</svg>;

// ---- pictures come from a few sheets. i is an item, or what pages.js calls an icon: a place on a sheet, a letter on a tile or a face
export const Face = ({ o, s = 48 }) => <i className="face" style={{ width: s, height: s, background: `linear-gradient(${o.light}, ${o.dark})` }}><i style={{ backgroundImage: `url(${faces})`, backgroundPosition: `${ORIGINS.indexOf(o) / (ORIGINS.length - 1) * 100}% 0` }} /></i>;
export function Icon({ i, s = 32 }) {
  const [sheet, x, y] = typeof i === "string" ? items[i].i : i;
  if (sheet === "face") return <Face o={ORIGINS.find(o => o.id === x)} s={s} />;
  if (sheet === "glyph") return <i className="glyph" aria-hidden="true" style={{ width: s, height: s, fontSize: s * (x.length > 1 ? .4 : .52), "--c": y }}>{x}</i>;
  const [w, h] = meta.sheets[sheet];
  return <i className={"icon " + sheet} aria-hidden="true" style={{ width: s, height: s, backgroundImage: `url(${SHEETS[sheet]})`, backgroundSize: `${w * s}px ${h * s}px`, backgroundPosition: `${-x * s}px ${-y * s}px` }} />;
}

// ---- words that are a thing in the game become a link to its page. Here says which page we're on
export const Here = createContext({});
export function Ref({ to, children }) {
  const p = pages[to.slice(6)], i = to.startsWith("/item/") && to.slice(6).replace("/", ":"), id = i && (items[i] ? i : "techron_" + i);
  const tip = useTip(() => id ? <Lore i={id} /> : <Card p={p} />, to, id ? items[id].n : p.n);
  return <a className="ref" href={"#" + to} {...tip}>{children}</a>;
}
export const Card = ({ p }) => <div className="lore pagecard"><Icon i={p.i} s={40} /><div><p className="name">{p.n}</p><p className="c7">{p.l || p.s[0]?.[1]}</p></div></div>;
export function Text({ t }) {
  const here = useContext(Here);
  return useMemo(() => link(String(t), here), [t, here]).map((x, k) => Array.isArray(x) ? <Ref key={k} to={x[1]}>{x[0]}</Ref> : x);
}

// ---- lore, with the game's § codes
export function Mc({ text, links }) {
  const out = [];
  let c = "", b = false, o = false;
  text.split(/(§.)/).forEach((p, k) => {
    if (p[0] === "§" && p.length === 2) {
      const x = p[1].toLowerCase();
      if (x === "l") b = true; else if (x === "o") o = true; else { c = x === "r" ? "" : "c" + x; b = o = false; }
    } else if (p) out.push(<span key={k} className={[c, b && "bold", o && "ital"].filter(Boolean).join(" ")}>{links ? <Text t={p} /> : p}</span>);
  });
  return out;
}
export function Lore({ i, extra, links }) {
  const e = items[i];
  return <div className="lore">
    <p className={"name r-" + e.r}>{e.n}</p>
    {e.l.map((l, k) => l ? <p key={k}><Mc text={l} links={links} /></p> : <p key={k} className="gap" />)}
    {e.m === "minecraft" && <p className="c7">From Minecraft</p>}
    {!e.l.length && e.s?.map(s => <p key={s[0]}><span className="c7">{s[0][0].toUpperCase() + s[0].slice(1)}: </span><span className="cf">{s[1]}</span></p>)}
    {extra}
  </div>;
}

// ---- hover cards: they follow the mouse. on a phone a tap shows the card, with a button to the page
const Tip = createContext(null);
export function TipProvider({ children }) {
  const [tip, set] = useState(null), box = useRef(null), mouse = useRef([0, 0]);
  const place = () => {
    const b = box.current;
    if (!b || tip?.sheet) return;
    const [x, y] = mouse.current, w = b.offsetWidth, h = b.offsetHeight;
    b.style.transform = `translate(${x + 18 + w > innerWidth ? Math.max(6, x - w - 14) : x + 18}px, ${Math.max(6, Math.min(innerHeight - h - 6, y - 14))}px)`;
  };
  useLayoutEffect(place);
  const latest = useRef(place);
  latest.current = place;
  useEffect(() => {
    const move = e => { mouse.current = [e.clientX, e.clientY]; latest.current(); };
    const away = () => set(null);
    const esc = e => e.key === "Escape" && set(null);
    addEventListener("pointermove", move); addEventListener("hashchange", away); addEventListener("keydown", esc);
    return () => { removeEventListener("pointermove", move); removeEventListener("hashchange", away); removeEventListener("keydown", esc); };
  }, []);
  return <Tip.Provider value={{ set, mouse }}>
    {children}
    {tip && createPortal(tip.sheet
      ? <div className="dim" onClick={() => set(null)}><div className="tip sheet" role="dialog" aria-label={tip.label} onClick={e => e.stopPropagation()}>{tip.body}{tip.to && <button className="go" onClick={() => go(tip.to)}>Open page</button>}</div></div>
      : <div className="tip" ref={box} role="tooltip">{tip.body}</div>, document.body)}
  </Tip.Provider>;
}
export function useTip(body, to, label) {
  const { set, mouse } = useContext(Tip), kind = useRef("mouse");
  return {
    onPointerDown: e => { kind.current = e.pointerType; },
    onPointerEnter: e => { if (e.pointerType === "mouse") { mouse.current = [e.clientX, e.clientY]; set({ body: body() }); } },
    onPointerLeave: e => { if (e.pointerType === "mouse") set(null); },
    onFocus: e => { if (e.currentTarget.matches(":focus-visible")) { const r = e.currentTarget.getBoundingClientRect(); mouse.current = [r.right, r.top]; set({ body: body() }); } },
    onBlur: () => { if (kind.current === "mouse") set(null); },
    onClick: e => { if (kind.current !== "mouse") { e.preventDefault(); e.nativeEvent.cardShown = true; set({ body: body(), sheet: true, to, label }); } },
  };
}

/** one item box. n is the count in the corner, p the chance. */
export function Slot({ i, n, p, size = 32, extra, plain: bare, badge }) {
  const tip = useTip(() => <Lore i={i} extra={extra} />, path(i), items[i].n);
  return <a className={"slot r-" + items[i].r + (bare ? " bare" : "")} href={"#" + path(i)} aria-label={items[i].n + (n > 1 ? " × " + n : "")} {...tip}>
    <Icon i={i} s={size} />
    {n > 1 && <b className="n">{n}</b>}
    {p && <b className="p">{Math.round(p * 1000) / 10}%</b>}
    {badge && <b className="more">+{badge}</b>}
  </a>;
}
/** an ingredient that can be several things: it takes turns, like the recipe book. */
export function Options({ x, size, one }) {
  const [k, set] = useState(0), many = x.o.length > 1;
  useEffect(() => { if (!many) return; const t = setInterval(() => set(v => v + 1), 1400); return () => clearInterval(t); }, [many]);
  const i = x.o[k % x.o.length];
  return <Slot i={i} n={one ? 1 : x.n} size={size} extra={many && <><p className="gap" /><p className="c9">{x.t ? x.t[0].toUpperCase() + x.t.slice(1) : "Any of these: " + x.o.slice(0, 6).map(o => items[o].n).join(", ")}</p></>} />;
}
const SUB = "₀₁₂₃₄₅₆₇₈₉";
export const pretty = f => f.replace(/(?<=[A-Za-z)\]])\d+/g, d => [...d].map(c => SUB[c]).join(""));
/** something you weigh: an element or a chemical. */
export function Weigh({ x, names }) {
  const el = x.e && (meta.elements[x.e] || ["bronze", 0, "#c08040"]);
  const name = el ? el[0] : (names?.[x.f[0]]?.[0] || pretty(x.f[0]));
  const gr = typeof x.gr === "number" ? +x.gr.toFixed(3) + " g" : x.gr + (/%/.test(x.gr) ? "" : " g");
  return <span className="weigh"><i style={{ background: el ? el[2] : "#64a8ff" }}>{el ? x.e[0].toUpperCase() + x.e.slice(1) : ""}</i><span><b>{gr}</b><small>{name}{x.mol ? `, ${x.mol} mol` : ""}{x.f?.length > 1 ? " or " + x.f.slice(1).map(pretty).join(", ") : ""}{x.dry ? ", dry" : ""}</small></span></span>;
}
export function Recipe({ r, names, open }) {
  const parts = r.in.filter(x => !x.keep), kept = r.in.filter(x => x.keep && x.o), at = r.at && items[r.at];
  const loose = r.g ? parts.filter(x => !x.o) : parts;
  return <div className="recipe">
    <div className="where">{at ? <Slot i={r.at} size={22} bare /> : null}<span>{at ? at.n : STATION[r.k]}</span>{r.x?.map(t => <small key={t}>{t}</small>)}</div>
    <div className="flow">
      {r.g && <div className="grid3">{r.g.map((c, k) => c < 0 ? <i key={k} className="slot none" /> : <Options key={k} x={r.in[c]} one />)}</div>}
      {loose.length > 0 && <div className="parts">{loose.map((x, k) => x.o ? <Options key={k} x={x} /> : <Weigh key={k} x={x} names={names} />)}</div>}
      <svg className="arrow" viewBox="0 0 24 12" aria-label="makes"><path d="M1 6h21M17 1l5 5-5 5" /></svg>
      <div className="parts">{r.out.map((o, k) => o.i ? <Slot key={k} i={o.i} n={o.n} p={o.p} extra={o.w && <p className="c7">{o.w}</p>} /> : <Weigh key={k} x={o} />)}</div>
    </div>
    {kept.length > 0 && <div className="tools"><small>Needs, but keeps</small>{kept.map((x, k) => <Options key={k} x={x} size={22} />)}</div>}
    {r.s && <details className="fold steps" open={open}><summary>Step by step</summary><ol>{r.s.map(t => <li key={t}><Text t={t} /></li>)}</ol></details>}
  </div>;
}

/** scrolls to a part of the page, and again when its link is clicked a second time (the address doesn't change then). */
export function useJump(at) {
  useEffect(() => {
    const jump = () => at && document.getElementById(at)?.scrollIntoView({ block: "start" });
    const again = e => { if (e.target.closest?.("a")?.getAttribute("href") === location.hash) jump(); };
    jump(); addEventListener("click", again);
    return () => removeEventListener("click", again);
  }, [at]);
}
/** the switch with the sliding blue pill. */
export function Seg({ value, set, options, label }) {
  const box = useRef(null), pill = useRef(null);
  const fit = () => { const on = box.current?.querySelector(".on"); if (on) { pill.current.style.width = on.offsetWidth + "px"; pill.current.style.transform = `translateX(${on.offsetLeft}px)`; } };
  useLayoutEffect(fit, [value, options.length]);
  useEffect(() => { document.fonts?.ready.then(fit); addEventListener("resize", fit); return () => removeEventListener("resize", fit); }, []);
  return <div className="seg" ref={box} role="group" aria-label={label}><i ref={pill} />{options.map(([v, t]) => <button key={v} className={v === value ? "on" : ""} aria-pressed={v === value} onClick={() => set(v)}>{t}</button>)}</div>;
}
/** the stat lines at the top of an item's lore. */
export const stats = i => { const l = items[i].l, end = l.indexOf(""); const top = l.slice(0, end < 0 ? l.length : end).filter(x => /§7:|: §/.test(x)); return top.length ? top.map(plain).map(t => t.replace(/^[^\w]+/, "").split(/: (.*)/)) : items[i].s || []; };
/** the journal writes in lower case. here sentences start with a capital. */
export const say = s => s.replace(/(^|[.!?:]\s+|\n)([a-z])(?!B\b)/g, (_, a, b) => a + b.toUpperCase());
export function useTitle(t) { useEffect(() => { document.title = t ? t + " · Techron Wiki" : "Techron Wiki"; }, [t]); }
