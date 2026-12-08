// Sign-in screen (web): a living orrery (zodiac wheel, 27 nakshatras, the navagrahas in orbit, Rahu and Ketu moving
// backwards) beside a glass card with Google's own sign-in button.
import { creditsCopy, legalLinks, SOURCE_URL } from "./credits";
import { BRAND, brandMeaning } from "./brand";
import { Fragment, useEffect, useRef, useState } from "react";
import type { Locale } from "./api";
import { exchangeGoogleCredential } from "./auth";
import { CosmicBackdrop } from "./CosmicBackdrop";
import { renderGoogleButton } from "./gis";
import { LOGIN_COPY, type LoginProps } from "./login-copy";

// "︎" asks for the plain text glyph, not the coloured emoji.
const SIGNS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map((g) => g + "︎");
const GRAHAS = [
  { key: "mercury", r: 58, size: 5, light: "#D7FFEF", color: "#4FD1A1", shade: "#1F7A5C", dur: 9 },
  { key: "venus", r: 82, size: 7, light: "#FFFFFF", color: "#F6DDF0", shade: "#B88AB0", dur: 14 },
  { key: "moon", r: 106, size: 6.5, light: "#FFFFFF", color: "#DCE3F5", shade: "#8C96B8", dur: 11 },
  { key: "mars", r: 130, size: 6, light: "#FFD2C2", color: "#FF6B4A", shade: "#9C2E1A", dur: 22 },
  { key: "jupiter", r: 156, size: 10, light: "#FFF4D6", color: "#F5BE4F", shade: "#A86E14", dur: 34 },
  { key: "saturn", r: 182, size: 8.5, light: "#E6ECFF", color: "#93A9F5", shade: "#3D4C8C", dur: 48 },
];
const FEATURE_ICONS = ["☉", "☾", "♡", "✦"];
const LANGS: [Locale, string][] = [["en", "EN"], ["te", "తెలుగు"], ["ta", "தமிழ்"]];

const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};

function Orrery() {
  const triangle = (offset: number) => [0, 120, 240].map((d) => polar(d + offset, 150).join(",")).join(" ");
  return <svg viewBox="-300 -300 600 600" role="img" aria-label="Navagraha orrery">
    <defs>
      <radialGradient id="jySun" cx="40%" cy="38%">
        <stop offset="0" stopColor="#FFFBEA" /><stop offset=".35" stopColor="#FFD77A" /><stop offset="1" stopColor="#EE7F1F" />
      </radialGradient>
      <radialGradient id="jyCorona"><stop offset=".45" stopColor="rgba(255,190,90,.55)" /><stop offset="1" stopColor="rgba(255,150,60,0)" /></radialGradient>
      <radialGradient id="jyNode" cx="40%" cy="38%"><stop offset="0" stopColor="#5B4AB8" /><stop offset="1" stopColor="#120E33" /></radialGradient>
      {GRAHAS.map((g) => <radialGradient key={g.key} id={`jy-${g.key}`} cx="35%" cy="32%">
        <stop offset="0" stopColor={g.light} /><stop offset=".45" stopColor={g.color} /><stop offset="1" stopColor={g.shade} />
      </radialGradient>)}
      <filter id="jyGlow" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>

    {/* Zodiac wheel: 12 rashis */}
    <g className="jy-spin-zodiac">
      <circle r="270" className="jy-line strong" /><circle r="232" className="jy-line strong" />
      {SIGNS.map((glyph, i) => {
        const [x1, y1] = polar(i * 30, 232); const [x2, y2] = polar(i * 30, 270);
        return <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} className="jy-line" />
          <text className="jy-sign" transform={`rotate(${i * 30 + 15}) translate(0 -244)`} textAnchor="middle">{glyph}</text>
        </g>;
      })}
    </g>

    {/* 27 nakshatras and their 108 padas */}
    <g className="jy-spin-nakshatra">
      <circle r="222" className="jy-line" />
      {Array.from({ length: 108 }, (_, i) => {
        const major = i % 4 === 0;
        const [x1, y1] = polar(i * (360 / 108), major ? 212 : 217); const [x2, y2] = polar(i * (360 / 108), 222);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={major ? "jy-tick major" : "jy-tick"} />;
      })}
      {Array.from({ length: 27 }, (_, i) => {
        const [x, y] = polar(i * (360 / 27) + 360 / 54, 204);
        return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.8 : 1.1} className="jy-star-dot" />;
      })}
    </g>

    {/* A quiet yantra behind the orbits */}
    <g className="jy-spin-yantra">
      <circle r="150" className="jy-yantra" /><polygon points={triangle(0)} className="jy-yantra" /><polygon points={triangle(60)} className="jy-yantra" />
      <circle r="75" className="jy-yantra" />
    </g>

    {/* Orbits */}
    {[...GRAHAS.map((g) => g.r), 204].map((r) => <circle key={r} r={r} className="jy-orbit" />)}

    {/* Surya at the centre */}
    <g className="jy-spin-rays">
      {Array.from({ length: 16 }, (_, i) => {
        const [x1, y1] = polar(i * 22.5, 36); const [x2, y2] = polar(i * 22.5, i % 2 ? 44 : 52);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="jy-ray" />;
      })}
    </g>
    <circle r="54" fill="url(#jyCorona)" className="jy-corona" />
    <circle r="28" fill="url(#jySun)" filter="url(#jyGlow)"><title>Surya</title></circle>

    {/* The grahas, each at its own pace */}
    {GRAHAS.map((g, i) => <g key={g.key} className="jy-revolve" style={{ animationDuration: `${g.dur}s`, animationDelay: `-${(i * 7.3) % g.dur}s` }}>
      <g transform={`translate(${g.r} 0)`}>
        {g.key === "saturn" && <ellipse rx="16" ry="4.5" transform="rotate(-22)" className="jy-saturn-ring" />}
        <circle r={g.size} fill={`url(#jy-${g.key})`} filter="url(#jyGlow)"><title>{g.key}</title></circle>
      </g>
    </g>)}

    {/* Rahu and Ketu: always opposite, always moving backwards */}
    <g className="jy-revolve reverse" style={{ animationDuration: "64s" }}>
      {[204, -204].map((x, i) => <g key={x} transform={`translate(${x} 0)`}>
        <circle r="7.5" className="jy-node-halo" />
        <circle r="6" fill="url(#jyNode)" className="jy-node"><title>{i ? "Ketu" : "Rahu"}</title></circle>
      </g>)}
    </g>
  </svg>;
}

export function LoginScreen({ locale, onLocale, status, config, onSignedIn, onRetry }: LoginProps) {
  useEffect(() => { document.title = `${BRAND} · ${brandMeaning(locale)}`; }, [locale]);
  const c = LOGIN_COPY[locale];
  const buttonRef = useRef<HTMLDivElement>(null);
  const onSignedInRef = useRef(onSignedIn);
  onSignedInRef.current = onSignedIn;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState("");

  useEffect(() => {
    const clientId = config?.google_client_id;
    const el = buttonRef.current;
    if (status !== "signed_out" || !clientId || !el) return;
    renderGoogleButton(el, clientId, locale, (credential) => {
      if (!credential) { setError(c.failed); return; }
      setBusy(true); setError("");
      exchangeGoogleCredential(credential)
        .then((session) => {
          setLeaving(session.user.name.split(" ")[0] || session.user.email);
          window.setTimeout(() => onSignedInRef.current(session), 900); // let the farewell animation play
        })
        .catch(() => { setBusy(false); setError(c.failed); });
    }, { width: 300 }).catch(() => setError(c.failed));
  }, [status, config, locale, c.failed]);

  return <div className={`jy-login${leaving ? " leaving" : ""}`} lang={locale}>
    <style>{CSS}</style>
    <CosmicBackdrop intense />
    <div className="jy-stage">
      <div className="jy-orrery-wrap"><div className="jy-orrery"><Orrery /></div></div>

      <div className="jy-column">
        <div className="jy-card">
          <div className="jy-emblem"><div className="jy-emblem-ring" /><div className="jy-emblem-core">ॐ</div></div>
          <h1 className="jy-title">Grahavani</h1>
          <div className="jy-sanskrit">{c.sanskrit}</div>
          <p className="jy-tag">{c.tagline}</p>

          <ul className="jy-feats">
            {c.features.map((text, i) => <li key={i} style={{ animationDelay: `${0.55 + i * 0.12}s` }}>
              <span className="jy-ic">{FEATURE_ICONS[i]}</span><span>{text}</span>
            </li>)}
          </ul>

          <div className="jy-begin">{c.begin}</div>
          {status === "loading" && <div className="jy-wait"><span className="jy-dots"><i /><i /><i /></span>{c.loading}</div>}
          {status === "offline" && <div className="jy-wait">
            <div className="jy-error">{c.offline}</div>
            <button type="button" className="jy-retry" onClick={onRetry}>{c.retry}</button>
          </div>}
          {status === "signed_out" && <>
            <div className="jy-sub">{c.signInSub}</div>
            <div className={`jy-gbtn${busy ? " busy" : ""}`}><div ref={buttonRef} /></div>
            {busy && !leaving && <div className="jy-wait small"><span className="jy-dots"><i /><i /><i /></span></div>}
            {!!error && <div className="jy-error">{error}</div>}
          </>}

          <div className="jy-langs" role="group" aria-label="Language">
            {LANGS.map(([value, label]) => <button key={value} type="button" onClick={() => onLocale(value)}
              className={value === locale ? "active" : ""}>{label}</button>)}
          </div>
          <div className="jy-privacy">🔒 {c.privacy}</div>
        </div>
        <div className="jy-foot">{c.footer}</div>
        <div className="jy-foot jy-src">
          {legalLinks(locale).map((link) => <Fragment key={link.url}><a href={link.url}>{link.label}</a>{" · "}</Fragment>)}
          <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">{creditsCopy(locale).source}</a>
        </div>
      </div>
    </div>
    {!!leaving && <div className="jy-welcome"><div>{c.welcome}, {leaving} ✦</div></div>}
  </div>;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:ital,wght@1,500&display=swap');
@property --jy-a { syntax: '<angle>'; initial-value: 0deg; inherits: false; }
.jy-login { position: fixed; inset: 0; overflow-y: auto; overflow-x: hidden; color: #F4EFE2; z-index: 10;
  font-family: system-ui, "Segoe UI", Roboto, "Noto Sans Telugu", "Noto Sans Tamil", "Nirmala UI", sans-serif; }
.jy-stage { position: relative; z-index: 1; min-height: 100%; box-sizing: border-box; display: flex; align-items: center;
  justify-content: center; gap: clamp(24px, 5vw, 80px); padding: 40px 24px; }
.jy-orrery-wrap { flex: none; }
.jy-orrery { width: min(46vw, 600px); aspect-ratio: 1; animation: jyAppear 1.8s cubic-bezier(.2,.7,.2,1) both;
  filter: drop-shadow(0 0 50px rgba(112, 89, 224, .35)); }
.jy-orrery svg { width: 100%; height: 100%; overflow: visible; }
.jy-line { fill: none; stroke: rgba(232, 176, 75, .22); stroke-width: 1; }
.jy-line.strong { stroke: rgba(232, 176, 75, .45); }
.jy-sign { fill: #F2CE85; font-size: 21px; font-family: "Segoe UI Symbol", "Noto Sans Symbols", "DejaVu Sans", serif; dominant-baseline: middle; }
.jy-tick { stroke: rgba(191, 182, 245, .35); stroke-width: 1; }
.jy-tick.major { stroke: rgba(242, 206, 133, .6); }
.jy-star-dot { fill: #FFF3CF; animation: jyTwinkle 3.2s ease-in-out infinite alternate; }
.jy-star-dot:nth-of-type(3n) { animation-delay: -1.1s; } .jy-star-dot:nth-of-type(4n) { animation-delay: -2.3s; }
.jy-yantra { fill: none; stroke: rgba(157, 139, 255, .22); stroke-width: 1; }
.jy-orbit { fill: none; stroke: rgba(200, 202, 227, .13); stroke-width: 1; stroke-dasharray: 2 5; }
.jy-ray { stroke: rgba(255, 200, 110, .55); stroke-width: 1.4; stroke-linecap: round; }
.jy-saturn-ring { fill: none; stroke: rgba(214, 224, 255, .85); stroke-width: 1.6; }
.jy-node { stroke: rgba(180, 156, 255, .8); stroke-width: 1; }
.jy-node-halo { fill: rgba(140, 110, 255, .22); animation: jyPulse 4s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
.jy-revolve, .jy-spin-zodiac, .jy-spin-nakshatra, .jy-spin-yantra, .jy-spin-rays, .jy-corona { transform-box: view-box; transform-origin: 0 0; }
.jy-spin-zodiac { animation: jySpin 240s linear infinite; }
.jy-spin-nakshatra { animation: jySpin 360s linear infinite reverse; }
.jy-spin-yantra { animation: jySpin 150s linear infinite; }
.jy-spin-rays { animation: jySpin 40s linear infinite; }
.jy-corona { animation: jyPulse 4.5s ease-in-out infinite; }
.jy-revolve { animation-name: jySpin; animation-timing-function: linear; animation-iteration-count: infinite; }
.jy-revolve.reverse { animation-direction: reverse; }

.jy-column { width: min(430px, 100%); flex: none; }
.jy-card { position: relative; padding: 34px 32px 24px; border-radius: 28px; box-sizing: border-box;
  background: linear-gradient(160deg, rgba(30, 25, 84, .74), rgba(9, 13, 38, .82));
  border: 1px solid rgba(232, 176, 75, .22); backdrop-filter: blur(18px) saturate(140%); -webkit-backdrop-filter: blur(18px) saturate(140%);
  box-shadow: 0 30px 90px rgba(0, 0, 0, .55), inset 0 1px 0 rgba(255, 255, 255, .06);
  animation: jyRise 1s .2s cubic-bezier(.2,.7,.2,1) both; }
.jy-card::before { content: ""; position: absolute; inset: -1px; border-radius: inherit; padding: 1.2px; pointer-events: none;
  background: conic-gradient(from var(--jy-a), transparent 0 62%, rgba(255, 214, 140, .95) 74%, rgba(157, 139, 255, .8) 82%, transparent 92%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude;
  animation: jyBorder 7s linear infinite; }
.jy-emblem { position: relative; width: 82px; height: 82px; margin: 0 auto 12px; display: grid; place-items: center; }
.jy-emblem-ring { position: absolute; inset: 0; border-radius: 50%; border: 1px dashed rgba(232, 176, 75, .6); animation: jySpin 20s linear infinite; }
.jy-emblem-core { width: 66px; height: 66px; border-radius: 50%; display: grid; place-items: center; font-size: 34px; color: #FFE3A3;
  background: radial-gradient(circle at 35% 30%, #3E2EA6, #15104A); border: 1px solid rgba(232, 176, 75, .75);
  animation: jyGlow 3.6s ease-in-out infinite; }
.jy-title { margin: 0; text-align: center; font-family: Cinzel, Georgia, serif; font-weight: 700; font-size: 42px; letter-spacing: .14em;
  background: linear-gradient(90deg, #C38A2A, #FFE7A8, #E8B04B, #FFF5D6, #C38A2A); background-size: 300% 100%;
  -webkit-background-clip: text; background-clip: text; color: transparent; animation: jyShimmer 9s linear infinite; }
.jy-sanskrit { text-align: center; font-family: "Cormorant Garamond", Georgia, serif; font-style: italic; font-size: 18px; color: #BFB6F5; margin-top: 2px; }
.jy-tag { text-align: center; color: #C8CAE3; font-size: 15px; line-height: 1.55; margin: 12px 0 18px; }
.jy-feats { list-style: none; padding: 0; margin: 0 0 22px; display: grid; gap: 9px; }
.jy-feats li { display: flex; align-items: center; gap: 12px; font-size: 14px; color: #DADCEF; line-height: 1.4;
  animation: jyRise .8s cubic-bezier(.2,.7,.2,1) both; }
.jy-ic { flex: none; width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; font-size: 16px; color: #FFD88A;
  background: rgba(112, 89, 224, .18); border: 1px solid rgba(157, 139, 255, .3); }
.jy-begin { display: flex; align-items: center; gap: 12px; font-family: Cinzel, Georgia, serif; font-size: 12.5px; letter-spacing: .18em;
  text-transform: uppercase; color: #E8B04B; }
.jy-login[lang="te"] .jy-begin, .jy-login[lang="ta"] .jy-begin { font-family: inherit; letter-spacing: .02em; font-size: 14px; text-transform: none; }
.jy-begin::before, .jy-begin::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(232, 176, 75, .55), transparent); }
.jy-sub { text-align: center; color: #9EA3C9; font-size: 13px; margin-top: 8px; }
.jy-gbtn { position: relative; display: flex; justify-content: center; min-height: 44px; margin: 14px 0 4px; transition: opacity .3s; }
.jy-gbtn::before { content: ""; position: absolute; left: 50%; top: 50%; width: 300px; height: 46px; transform: translate(-50%, -50%);
  border-radius: 999px; background: linear-gradient(90deg, rgba(232, 176, 75, .55), rgba(112, 89, 224, .6)); filter: blur(16px);
  animation: jyGlowBar 3.2s ease-in-out infinite; pointer-events: none; }
.jy-gbtn > div { position: relative; }
.jy-gbtn.busy { opacity: .45; pointer-events: none; }
.jy-wait { display: flex; flex-direction: column; align-items: center; gap: 10px; color: #C8CAE3; font-size: 14px; margin: 16px 0 6px; }
.jy-wait.small { margin: 6px 0; }
.jy-dots { display: inline-flex; gap: 6px; } .jy-dots i { width: 7px; height: 7px; border-radius: 50%; background: #E8B04B; animation: jyDot 1.2s ease-in-out infinite; }
.jy-dots i:nth-child(2) { animation-delay: .15s; background: #BFB6F5; } .jy-dots i:nth-child(3) { animation-delay: .3s; background: #6FD3C8; }
.jy-error { color: #FF9C8A; font-size: 13px; text-align: center; margin-top: 6px; line-height: 1.45; }
.jy-retry { border: 1px solid rgba(232, 176, 75, .6); background: rgba(232, 176, 75, .12); color: #FFE3A3; border-radius: 999px;
  padding: 8px 18px; font-size: 14px; cursor: pointer; }
.jy-langs { display: flex; justify-content: center; gap: 4px; margin: 18px auto 0; padding: 3px; width: fit-content; border-radius: 999px;
  background: rgba(26, 32, 80, .8); border: 1px solid rgba(37, 44, 92, .9); }
.jy-langs button { border: 0; background: transparent; color: #8F94BC; font-size: 13px; font-weight: 700; padding: 6px 14px;
  border-radius: 999px; cursor: pointer; transition: background .25s, color .25s; font-family: inherit; }
.jy-langs button.active { background: #3A2F8F; color: #FFF; box-shadow: 0 0 14px rgba(112, 89, 224, .5); }
.jy-langs button:hover:not(.active) { color: #DCD6FF; }
.jy-privacy { text-align: center; color: #8389B3; font-size: 12px; line-height: 1.5; margin-top: 14px; }
.jy-foot { text-align: center; color: #6F749C; font-size: 12px; letter-spacing: .08em; margin-top: 14px; animation: jyRise 1s .9s both; }
.jy-src { letter-spacing: 0; font-size: 11px; margin-top: 8px; line-height: 1.5; max-width: 420px; margin-left: auto; margin-right: auto; }
.jy-src a { color: #9AA0D8; }

.jy-welcome { position: fixed; inset: 0; z-index: 3; display: grid; place-items: center; pointer-events: none;
  background: radial-gradient(circle, rgba(255, 220, 150, .0) 0%, rgba(7, 10, 28, .0) 60%); }
.jy-welcome div { font-family: Cinzel, Georgia, serif; font-size: clamp(26px, 4vw, 40px); letter-spacing: .08em; color: #FFE7A8;
  text-shadow: 0 0 30px rgba(232, 176, 75, .6); animation: jyWelcome .9s ease-out both; }
.jy-login[lang="te"] .jy-welcome div, .jy-login[lang="ta"] .jy-welcome div { font-family: inherit; letter-spacing: 0; }
.jy-login.leaving .jy-card, .jy-login.leaving .jy-foot { animation: jyLeave .7s ease-in both; }
.jy-login.leaving .jy-orrery { animation: jyZoom .9s ease-in both; }

@keyframes jySpin { to { transform: rotate(360deg); } }
@keyframes jyPulse { 0%, 100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.14); opacity: 1; } }
@keyframes jyTwinkle { from { opacity: .25; } to { opacity: 1; } }
@keyframes jyAppear { from { opacity: 0; transform: scale(.82) rotate(-25deg); } to { opacity: 1; transform: none; } }
@keyframes jyRise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
@keyframes jyBorder { to { --jy-a: 360deg; } }
@keyframes jyShimmer { to { background-position: 300% 0; } }
@keyframes jyGlow { 0%, 100% { box-shadow: 0 0 22px rgba(232, 176, 75, .3); } 50% { box-shadow: 0 0 42px rgba(232, 176, 75, .6); } }
@keyframes jyGlowBar { 0%, 100% { opacity: .45; } 50% { opacity: .85; } }
@keyframes jyDot { 0%, 80%, 100% { transform: scale(.6); opacity: .4; } 40% { transform: scale(1); opacity: 1; } }
@keyframes jyLeave { to { opacity: 0; transform: translateY(-14px) scale(.97); } }
@keyframes jyZoom { to { opacity: 0; transform: scale(1.5) rotate(20deg); } }
@keyframes jyWelcome { from { opacity: 0; transform: scale(.85); letter-spacing: .3em; } to { opacity: 1; transform: none; } }

@media (max-width: 920px) {
  .jy-orrery-wrap { position: fixed; inset: 0; display: grid; place-items: center; pointer-events: none; opacity: .42; }
  .jy-orrery { width: 118vmin; }
  .jy-card { padding: 28px 22px 20px; }
  .jy-title { font-size: 36px; }
}
@media (prefers-reduced-motion: reduce) {
  .jy-login *, .jy-login *::before { animation-duration: .01ms !important; animation-iteration-count: 1 !important; }
}
`;
