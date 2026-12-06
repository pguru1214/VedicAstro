// Live Sky (web): an interactive sidereal wheel with the nine grahas at their real positions.
// GSAP drives the intro (wheel draws in, planets fly out from Earth), playback through time (so retrograde
// loops are visible), a gentle pointer tilt and the info card. Positions come from /sky/track (one request,
// a year either side of today every 2 days); the wheel interpolates between those points.
import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { API_BASE_URL } from "./config";
import type { Locale } from "./api";
import { GOCHARA_GOOD, skyCopy } from "./sky-copy";

export type LiveSkyProps = {
  locale: Locale;
  planetName: (planet: string) => string;
  signName: (sign: number) => string;
  nakshatraName: (index: number) => string;
  /** The user's Lagna and Moon signs, when their chart is loaded (for "your house" and gochara). */
  natal?: { lagna: number; moon: number } | null;
  onMakeChart: () => void;
};
type Track = { days: number[]; planets: string[]; longitudes: Record<string, number[]> };

const CX = 300, CY = 300, R_OUT = 286, R_SIGN_IN = 236, R_NAK = 230;
const ORBIT: Record<string, number> = { moon: 62, mercury: 88, venus: 112, sun: 136, mars: 158, jupiter: 180, saturn: 202, rahu: 220, ketu: 220 };
const COLOR: Record<string, [string, string]> = {
  sun: ["#FFE29A", "#FF9F1C"], moon: ["#FFFFFF", "#AFC3E8"], mars: ["#FF9A8A", "#E2362B"], mercury: ["#B5F5CF", "#2FB36B"],
  jupiter: ["#FFF0B8", "#E8A93B"], venus: ["#FFE6F4", "#F08DC0"], saturn: ["#C9D1FF", "#5B67D8"], rahu: ["#CFC2F2", "#6C55B5"], ketu: ["#F2DCC4", "#A9784A"],
};
const SIZE: Record<string, number> = { sun: 13, moon: 10, mars: 8, mercury: 7, jupiter: 12, venus: 9, saturn: 11, rahu: 8, ketu: 8 };
const GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map((g) => `${g}︎`);
const LOCALE_TAG: Record<Locale, string> = { en: "en-IN", te: "te-IN", ta: "ta-IN" };

// Longitude 0° (Aries) sits on the left and the zodiac runs anticlockwise, like a horoscope wheel.
const pt = (lon: number, r: number) => {
  const a = (lon * Math.PI) / 180;
  return { x: CX - r * Math.cos(a), y: CY + r * Math.sin(a) };
};
const sector = (sign: number, r1: number, r2: number) => {
  const a = pt(sign * 30, r2), b = pt(sign * 30 + 30, r2), c = pt(sign * 30 + 30, r1), d = pt(sign * 30, r1);
  // Increasing longitude = anticlockwise on screen = sweep flag 0.
  return `M${a.x},${a.y} A${r2},${r2} 0 0 0 ${b.x},${b.y} L${c.x},${c.y} A${r1},${r1} 0 0 1 ${d.x},${d.y} Z`;
};

function longitudeAt(track: Track, planet: string, t: number): { lon: number; retro: boolean } {
  const L = track.longitudes[planet];
  const step = track.days[1] - track.days[0];
  const pos = Math.min(Math.max((t - track.days[0]) / step, 0), track.days.length - 1.0001);
  const i = Math.floor(pos), f = pos - i;
  const d = ((L[i + 1] - L[i] + 540) % 360) - 180;
  return { lon: (L[i] + d * f + 360) % 360, retro: d < 0 };
}

export function LiveSky({ locale, planetName, signName, nakshatraName, natal, onMakeChart }: LiveSkyProps) {
  const c = skyCopy(locale);
  const [track, setTrack] = useState<Track | null>(null);
  const [failed, setFailed] = useState(false);
  const [t, setT] = useState(0);
  const [intro, setIntro] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [picked, setPicked] = useState<string>("moon");
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    let alive = true;
    fetch(`${API_BASE_URL}/sky/track?start=-365&end=365&step=2`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: Track) => alive && setTrack(data))
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, []);

  // Intro: the wheel draws itself, then the planets fly out from Earth to where they are now.
  useEffect(() => {
    if (!track || !svg.current) return;
    if (reduced) { setIntro(1); return; }
    const q = gsap.utils.selector(svg.current);
    const proxy = { k: 0 };
    const tl = gsap.timeline();
    tl.from(q(".ls-ring"), { scale: 0.7, opacity: 0, transformOrigin: "50% 50%", duration: 1.2, ease: "expo.out", stagger: 0.08 })
      .from(q(".ls-glyph"), { opacity: 0, scale: 0.2, transformOrigin: "50% 50%", duration: 0.5, ease: "back.out(2)", stagger: 0.04 }, "-=0.9")
      .from(q(".ls-orbit"), { strokeDashoffset: 1400, duration: 1.4, ease: "power2.inOut", stagger: 0.05 }, "-=0.8")
      .to(proxy, { k: 1, duration: 1.6, ease: "expo.out", onUpdate: () => setIntro(proxy.k) }, "-=1.1");
    return () => { tl.kill(); };
  }, [track, reduced]);

  // Playback: days run forward (about 3 weeks per second) and loop back to a year ago.
  useEffect(() => {
    if (!playing || !track) return;
    const end = track.days[track.days.length - 1], start = track.days[0];
    const tick = (_time: number, delta: number) => {
      let next = tRef.current + (delta / 1000) * 21;
      if (next > end) next = start;
      tRef.current = next;
      setT(next);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [playing, track]);

  // A gentle 3D tilt that follows the pointer.
  useEffect(() => {
    const el = stage.current;
    if (!el || reduced) return;
    const rx = gsap.quickTo(el, "rotationX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(el, "rotationY", { duration: 0.8, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      ry(((e.clientX - b.left) / b.width - 0.5) * 10);
      rx(-((e.clientY - b.top) / b.height - 0.5) * 10);
    };
    const leave = () => { rx(0); ry(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [reduced, track]);

  // Info card swaps in with a small lift whenever another planet is chosen.
  useEffect(() => {
    if (card.current && !reduced) gsap.fromTo(card.current, { y: 10, opacity: 0.2 }, { y: 0, opacity: 1, duration: 0.45, ease: "power2.out" });
  }, [picked, reduced]);

  const seek = (value: number) => { setPlaying(false); tRef.current = value; setT(value); };
  const at = (planet: string) => (track ? longitudeAt(track, planet, t) : { lon: 0, retro: false });
  const date = new Date(Date.now() + t * 86400000);
  const dateLabel = date.toLocaleDateString(LOCALE_TAG[locale], { day: "numeric", month: "long", year: "numeric" });
  const rel = Math.round(t);
  const relLabel = rel === 0 ? c.today : rel < 0 ? c.daysAgo(-rel) : c.daysAhead(rel);

  const sel = track ? at(picked) : null;
  const selSign = sel ? Math.floor(sel.lon / 30) : 0;
  const moon = track ? at("moon") : null;
  const retroNow = track ? track.planets.filter((p) => p !== "rahu" && p !== "ketu" && at(p).retro) : [];
  const fromLagna = natal ? ((selSign - natal.lagna + 12) % 12) + 1 : null;
  const fromMoon = natal ? ((selSign - natal.moon + 12) % 12) + 1 : null;
  const good = fromMoon !== null ? GOCHARA_GOOD[picked]?.includes(fromMoon) : null;

  return <div className={`ls-root${locale !== "en" ? " indic" : ""}`}>
    <style>{CSS}</style>
    <div className="ls-head">
      <span className="ls-kicker"><i className="ls-live" />{c.kicker}</span>
      <h2 className="ls-title">{c.title}</h2>
      <p className="ls-sub">{c.sub}</p>
    </div>
    <div className="ls-body">
      <div className="ls-stagewrap">
        <div className="ls-stage" ref={stage}>
          {!track && <div className="ls-wait">{failed ? c.offline : c.loading}</div>}
          {track && <svg ref={svg} viewBox="0 0 600 600" className="ls-svg" role="img" aria-label={c.title}>
            <defs>
              <radialGradient id="ls-earth" cx="40%" cy="35%"><stop offset="0%" stopColor="#9FD8FF" /><stop offset="60%" stopColor="#2A6FD6" /><stop offset="100%" stopColor="#0E2A6B" /></radialGradient>
              <radialGradient id="ls-halo"><stop offset="0%" stopColor="rgba(232,176,75,.20)" /><stop offset="100%" stopColor="rgba(232,176,75,0)" /></radialGradient>
              {Object.entries(COLOR).map(([p, [a, b]]) => <radialGradient key={p} id={`ls-g-${p}`} cx="35%" cy="30%"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></radialGradient>)}
              <filter id="ls-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <circle cx={CX} cy={CY} r={R_OUT + 8} fill="url(#ls-halo)" />
            <g className="ls-ring">
              <circle cx={CX} cy={CY} r={R_OUT} className="ls-line-strong" />
              <circle cx={CX} cy={CY} r={R_SIGN_IN} className="ls-line" />
              {natal && [natal.lagna, natal.moon].map((sign, i) => <path key={`hl-${i}`} d={sector(sign, R_SIGN_IN, R_OUT)} className={i === 0 ? "ls-lagna" : "ls-moonsign"} />)}
              <path d={sector(selSign, R_SIGN_IN, R_OUT)} className="ls-selsign" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = pt(i * 30, R_SIGN_IN), b = pt(i * 30, R_OUT);
                return <line key={`div-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="ls-line" />;
              })}
            </g>
            <g className="ls-ring ls-spin">
              {Array.from({ length: 108 }, (_, i) => {
                const a = pt(i * (360 / 108), R_NAK), b = pt(i * (360 / 108), R_NAK - (i % 4 === 0 ? 7 : 3));
                return <line key={`pada-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={i % 4 === 0 ? "ls-tick-strong" : "ls-tick"} />;
              })}
            </g>
            {GLYPHS.map((g, i) => {
              const p = pt(i * 30 + 15, (R_SIGN_IN + R_OUT) / 2);
              const active = (natal && (i === natal.lagna || i === natal.moon)) || i === selSign;
              return <g key={`g-${i}`} className="ls-glyph">
                <text x={p.x} y={p.y - 3} className={`ls-sign${active ? " on" : ""}`} textAnchor="middle" dominantBaseline="middle">{g}</text>
                <text x={p.x} y={p.y + 15} className="ls-signname" textAnchor="middle">{signName(i)}</text>
              </g>;
            })}
            {Object.entries(ORBIT).filter(([p]) => p !== "ketu").map(([p, r]) => <circle key={`o-${p}`} cx={CX} cy={CY} r={r} className="ls-orbit" strokeDasharray="2 6" />)}
            <circle cx={CX} cy={CY} r={22} fill="url(#ls-earth)" filter="url(#ls-glow)" className="ls-earth" />
            {track.planets.map((p) => {
              const { lon, retro } = at(p);
              const pos = pt(lon, ORBIT[p] * intro);
              const r = SIZE[p];
              const on = p === picked;
              return <g key={p} className={`ls-planet${on ? " on" : ""}`} transform={`translate(${pos.x},${pos.y})`} opacity={Math.min(1, intro * 1.4)}
                onPointerEnter={() => setPicked(p)} onClick={() => setPicked(p)} tabIndex={0} role="button" aria-label={planetName(p)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setPicked(p); }}>
                <circle r={r + 9} className="ls-hit" />
                {on && <circle r={r + 6} className="ls-pickring" />}
                <circle r={r} fill={`url(#ls-g-${p})`} filter="url(#ls-glow)" className={`ls-orb ls-orb-${p}`} />
                {p === "saturn" && <ellipse rx={r + 6} ry={3.2} className="ls-saturn-ring" transform="rotate(-20)" />}
                <text y={r + 13} textAnchor="middle" className="ls-plabel">{planetName(p)}{retro && p !== "rahu" && p !== "ketu" ? " ℞" : ""}</text>
              </g>;
            })}
          </svg>}
        </div>
      </div>

      <div className="ls-side">
        <div className="ls-date">
          <div className="ls-datebig">{dateLabel}</div>
          <div className="ls-daterel">{relLabel}</div>
        </div>
        {track && sel && <div className="ls-card" ref={card}>
          <div className="ls-cardhead">
            <span className={`ls-dot ls-orb-${picked}`} style={{ background: `radial-gradient(circle at 35% 30%, ${COLOR[picked][0]}, ${COLOR[picked][1]})` }} />
            <div>
              <div className="ls-pname">{planetName(picked)}{sel.retro && picked !== "rahu" && picked !== "ketu" ? <span className="ls-retro">℞ {c.retro}</span> : null}</div>
              <div className="ls-pwhere">{signName(selSign)} {(sel.lon % 30).toFixed(1)}° · {c.nakshatra} {nakshatraName(Math.floor(sel.lon / (360 / 27)) + 1)}</div>
            </div>
          </div>
          <p className="ls-meaning">{c.meaning[picked]}</p>
          {natal ? <div className="ls-personal">
            <div>{c.fromLagna(fromLagna!)}</div>
            <div>{c.fromMoon(fromMoon!)}</div>
            <div className={good ? "ls-good" : "ls-care"}>{good ? `✓ ${c.favourable}` : `⚠ ${c.careful}`}</div>
          </div> : <button className="ls-cta" onClick={onMakeChart}>✦ {c.makeChart}</button>}
          <div className="ls-pick">
            {track.planets.map((p) => <button key={p} className={`ls-chip${p === picked ? " on" : ""}`} onClick={() => setPicked(p)}>
              <i style={{ background: COLOR[p][1] }} />{planetName(p)}
            </button>)}
          </div>
        </div>}
        {track && moon && <div className="ls-facts">
          <div>☾ {c.moonLine(signName(Math.floor(moon.lon / 30)), nakshatraName(Math.floor(moon.lon / (360 / 27)) + 1))}</div>
          <div>℞ {retroNow.length ? c.retroLine(retroNow.map(planetName).join(", ")) : c.noRetro}</div>
        </div>}
      </div>
    </div>

    {track && <div className="ls-time">
      <button className="ls-play" onClick={() => setPlaying(!playing)} aria-label={playing ? c.pause : c.play}>{playing ? "❚❚" : "▶"}</button>
      <button className="ls-step" onClick={() => seek(Math.max(track.days[0], Math.round(t) - 30))}>−1 {c.month}</button>
      <input className="ls-range" type="range" min={track.days[0]} max={track.days[track.days.length - 1]} step={1} value={t}
        onChange={(e) => seek(Number(e.target.value))} aria-label={relLabel}
        style={{ ["--p" as string]: `${((t - track.days[0]) / (track.days[track.days.length - 1] - track.days[0])) * 100}%` }} />
      <button className="ls-step" onClick={() => seek(Math.min(track.days[track.days.length - 1], Math.round(t) + 30))}>+1 {c.month}</button>
      <button className={`ls-today${rel === 0 ? " on" : ""}`} onClick={() => seek(0)}>{c.today}</button>
    </div>}
    <div className="ls-method">{c.method}</div>
  </div>;
}

const CSS = `
.ls-root { position: relative; border-radius: 28px; padding: 26px 26px 18px; margin: 6px 0 18px; overflow: hidden;
  background: radial-gradient(120% 90% at 20% 0%, rgba(112,89,224,.22), transparent 55%), radial-gradient(90% 80% at 100% 100%, rgba(14,77,107,.28), transparent 60%), rgba(10,13,38,.72);
  border: 1px solid rgba(232,176,75,.22); box-shadow: 0 30px 80px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.06); backdrop-filter: blur(10px); }
.ls-root::before { content: ""; position: absolute; inset: -1px; border-radius: 28px; padding: 1px; pointer-events: none;
  background: conic-gradient(from var(--ls-a, 0deg), transparent 0 70%, rgba(247,213,138,.7) 80%, transparent 90%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; animation: ls-border 9s linear infinite; }
@property --ls-a { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
@keyframes ls-border { to { --ls-a: 360deg; } }
.ls-head { position: relative; max-width: 680px; }
.ls-kicker { display: inline-flex; align-items: center; gap: 8px; font: 700 12px/1 system-ui, sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #F7D58A; }
.ls-live { width: 8px; height: 8px; border-radius: 50%; background: #3BE58F; box-shadow: 0 0 0 0 rgba(59,229,143,.6); animation: ls-pulse 2s ease-out infinite; }
@keyframes ls-pulse { 0% { box-shadow: 0 0 0 0 rgba(59,229,143,.55); } 100% { box-shadow: 0 0 0 12px rgba(59,229,143,0); } }
.ls-title { margin: 10px 0 6px; font-family: Cinzel, Georgia, serif; font-size: clamp(26px, 3.4vw, 38px); font-weight: 700; letter-spacing: .02em;
  background: linear-gradient(100deg, #FFF3D6 0%, #F7D58A 35%, #E8B04B 60%, #FFF3D6 100%); background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: ls-shine 7s ease-in-out infinite; }
@keyframes ls-shine { 50% { background-position: 100% 0; } }
.ls-sub { margin: 0; color: #B9BDDD; font: 400 15px/1.55 system-ui, sans-serif; }
.ls-body { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(260px, 1fr); gap: 22px; align-items: center; margin-top: 10px; }
@media (max-width: 860px) { .ls-body { grid-template-columns: 1fr; } .ls-root { padding: 20px 14px 14px; } }
@media (max-width: 600px) { .ls-time .ls-range { order: -1; flex: 1 1 100%; } .ls-time { gap: 8px; } }
.ls-root.indic .ls-kicker, .ls-root.indic .ls-title { letter-spacing: 0; }
.ls-stagewrap { perspective: 1100px; }
.ls-stage { position: relative; aspect-ratio: 1; width: 100%; max-width: 560px; margin: 0 auto; transform-style: preserve-3d; will-change: transform; }
.ls-svg { width: 100%; height: 100%; overflow: visible; }
.ls-wait { position: absolute; inset: 0; display: grid; place-items: center; color: #9AA0C8; font: 500 15px system-ui, sans-serif; }
.ls-line { stroke: rgba(201,190,255,.18); fill: none; } .ls-line-strong { stroke: rgba(232,176,75,.45); fill: none; stroke-width: 1.2; }
.ls-tick { stroke: rgba(201,190,255,.18); } .ls-tick-strong { stroke: rgba(247,213,138,.45); }
.ls-spin { transform-origin: 300px 300px; animation: ls-rot 240s linear infinite; }
@keyframes ls-rot { to { transform: rotate(-360deg); } }
.ls-lagna { fill: rgba(232,176,75,.16); stroke: rgba(232,176,75,.55); } .ls-moonsign { fill: rgba(175,195,232,.12); stroke: rgba(175,195,232,.45); }
.ls-selsign { fill: rgba(139,123,255,.16); transition: d .4s ease; }
.ls-sign { font: 600 22px "Segoe UI Symbol", "Noto Sans Symbols 2", system-ui; fill: rgba(232,226,255,.62); transition: fill .3s; }
.ls-sign.on { fill: #F7D58A; filter: drop-shadow(0 0 6px rgba(247,213,138,.8)); }
.ls-signname { font: 500 10.5px system-ui, sans-serif; fill: rgba(185,189,221,.7); }
.ls-orbit { fill: none; stroke: rgba(160,150,255,.16); stroke-dashoffset: 0; }
.ls-earth { animation: ls-breathe 4s ease-in-out infinite; transform-origin: 300px 300px; }
@keyframes ls-breathe { 50% { transform: scale(1.06); } }
.ls-planet { cursor: pointer; outline: none; }
.ls-hit { fill: transparent; }
.ls-orb { transition: transform .25s ease; } .ls-planet:hover .ls-orb, .ls-planet.on .ls-orb { transform: scale(1.25); }
.ls-orb-sun { animation: ls-sunpulse 3s ease-in-out infinite; } @keyframes ls-sunpulse { 50% { filter: drop-shadow(0 0 10px #FFB547); } }
.ls-pickring { fill: none; stroke: #F7D58A; stroke-width: 1.2; stroke-dasharray: 3 3; animation: ls-rot 8s linear infinite; }
.ls-saturn-ring { fill: none; stroke: rgba(201,209,255,.85); stroke-width: 1.4; }
.ls-plabel { font: 600 11px system-ui, sans-serif; fill: #E9E6FF; paint-order: stroke; stroke: rgba(5,7,26,.85); stroke-width: 3px; pointer-events: none; }
.ls-planet.on .ls-plabel { fill: #F7D58A; }
.ls-side { display: flex; flex-direction: column; gap: 12px; }
.ls-datebig { font-family: Cinzel, Georgia, serif; font-size: 22px; color: #F4EFE2; } .ls-daterel { color: #9AA0C8; font: 500 13px system-ui, sans-serif; margin-top: 2px; }
.ls-card { border-radius: 18px; padding: 16px; background: linear-gradient(160deg, rgba(255,255,255,.07), rgba(255,255,255,.02)); border: 1px solid rgba(255,255,255,.10); }
.ls-cardhead { display: flex; gap: 12px; align-items: center; }
.ls-dot { width: 34px; height: 34px; border-radius: 50%; flex: none; box-shadow: 0 0 18px rgba(247,213,138,.35); }
.ls-pname { color: #F4EFE2; font: 700 19px system-ui, sans-serif; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.ls-retro { font: 700 11px system-ui, sans-serif; color: #FFB4A8; background: rgba(226,69,43,.16); border: 1px solid rgba(226,69,43,.35); padding: 2px 8px; border-radius: 99px; }
.ls-pwhere { color: #B9BDDD; font: 500 13.5px system-ui, sans-serif; margin-top: 2px; }
.ls-meaning { color: #D6D8EE; font: 400 14.5px/1.5 system-ui, sans-serif; margin: 12px 0 8px; }
.ls-personal { display: grid; gap: 4px; color: #C8CAE3; font: 500 13.5px/1.45 system-ui, sans-serif; padding-top: 8px; border-top: 1px dashed rgba(255,255,255,.12); }
.ls-good { color: #6EE7A8; font-weight: 700; } .ls-care { color: #FFC36B; font-weight: 700; }
.ls-cta { width: 100%; margin-top: 4px; padding: 11px 14px; border-radius: 12px; border: 1px solid rgba(232,176,75,.55); background: linear-gradient(135deg, rgba(232,176,75,.22), rgba(112,89,224,.22)); color: #F7D58A; font: 700 14px system-ui, sans-serif; cursor: pointer; transition: transform .2s, box-shadow .2s; }
.ls-cta:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(232,176,75,.18); }
.ls-pick { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.ls-chip { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 99px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.03); color: #C8CAE3; font: 600 12px system-ui, sans-serif; cursor: pointer; transition: all .2s; }
.ls-chip i { width: 8px; height: 8px; border-radius: 50%; } .ls-chip:hover { border-color: rgba(247,213,138,.5); color: #fff; } .ls-chip.on { background: rgba(232,176,75,.16); border-color: rgba(232,176,75,.6); color: #F7D58A; }
.ls-facts { display: grid; gap: 6px; color: #B9BDDD; font: 500 13.5px/1.45 system-ui, sans-serif; padding: 0 4px; }
.ls-time { display: flex; align-items: center; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
.ls-play { width: 44px; height: 44px; border-radius: 50%; border: none; cursor: pointer; color: #1A1240; font-size: 15px; font-weight: 900;
  background: linear-gradient(135deg, #FFE3A3, #E8B04B); box-shadow: 0 0 0 0 rgba(232,176,75,.5), 0 8px 24px rgba(232,176,75,.3); transition: transform .2s; animation: ls-playglow 2.8s ease-in-out infinite; }
.ls-play:hover { transform: scale(1.08); } @keyframes ls-playglow { 50% { box-shadow: 0 0 0 8px rgba(232,176,75,0), 0 8px 24px rgba(232,176,75,.35); } }
.ls-step, .ls-today { padding: 9px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,.1); background: rgba(255,255,255,.04); color: #C8CAE3; font: 600 12.5px system-ui, sans-serif; cursor: pointer; white-space: nowrap; }
.ls-step:hover, .ls-today:hover { border-color: rgba(247,213,138,.45); color: #fff; } .ls-today.on { color: #F7D58A; border-color: rgba(232,176,75,.55); }
.ls-range { flex: 1 1 200px; min-width: 160px; height: 6px; -webkit-appearance: none; appearance: none; border-radius: 99px; cursor: pointer;
  background: linear-gradient(90deg, #7059E0 0%, #E8B04B var(--p), rgba(255,255,255,.1) var(--p)); }
.ls-range::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: #FFF3D6; border: 3px solid #E8B04B; box-shadow: 0 0 14px rgba(232,176,75,.7); }
.ls-range::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: #FFF3D6; border: 3px solid #E8B04B; }
.ls-method { margin-top: 10px; color: #6F749C; font: 500 11.5px system-ui, sans-serif; }
.ls-root button:focus-visible, .ls-planet:focus-visible .ls-orb { outline: 3px solid #F7D58A; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .ls-spin, .ls-earth, .ls-orb-sun, .ls-pickring, .ls-title, .ls-root::before, .ls-play, .ls-live { animation: none !important; } }
`;
