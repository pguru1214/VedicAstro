// Printable reports (web): builds a light, A4, print-ready HTML document from the app's own computed text and
// opens the browser's print window, where the user picks "Save as PDF". Printing through the browser keeps
// Telugu and Tamil letters correctly joined and the text selectable. Nothing is sent to any server.
import type { Locale } from "./api";

export type Tone = "excellent" | "good" | "mixed" | "care" | "challenging";
export type ChartCell = { label: string; planets: string; lagna: boolean; house?: number };
export type Block =
  | { t: "p"; text: string; tone?: "muted" | "strong" }
  | { t: "head"; text: string; tone?: "good" | "care" }
  | { t: "list"; items: string[]; tone?: "good" | "care"; head?: string }
  | { t: "kv"; rows: [string, string][] }
  | { t: "charts"; charts: { title: string; cells: ChartCell[]; lagnaTag: string }[] }
  | { t: "timeline"; head?: string; items: { years: string; ages?: string; text: string; why?: string; good: boolean; now?: boolean }[] }
  | { t: "card"; title: string; sub?: string; badge?: { label: string; tone: Tone }; blocks: Block[]; highlight?: boolean };
export type Section = { title: string; intro?: string; blocks: Block[]; newPage?: boolean };
export type ReportDoc = {
  locale: Locale; kind: string; title: string; subtitle: string; filename: string;
  meta: [string, string][]; sections: Section[]; disclaimer: string; generatedLabel: string; brandLine: string;
};

const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// South Indian chart: fixed sign boxes around the edge (sign index 0 = Aries), title in the middle.
const GRID: (number | null)[] = [11, 0, 1, 2, 10, null, null, 3, 9, null, null, 4, 8, 7, 6, 5];

function chartHtml(title: string, cells: ChartCell[], lagnaTag: string): string {
  const boxes = GRID.map((sign, i) => {
    if (sign === null) return i === 5 ? `<div class="c-mid">${esc(title)}</div>` : "";
    const c = cells[sign];
    return `<div class="c-cell${c?.lagna ? " lagna" : ""}"><span class="c-head"><span class="c-sign">${esc(c?.label ?? "")}</span>${c?.house ? `<span class="c-no">${c.house}</span>` : ""}</span>${c?.lagna ? `<span class="c-tag">${esc(lagnaTag)}</span>` : ""}<span class="c-pl">${esc(c?.planets ?? "")}</span></div>`;
  }).join("");
  return `<figure class="chart"><div class="c-grid">${boxes}</div></figure>`;
}

function blockHtml(b: Block): string {
  switch (b.t) {
    case "p": return `<p class="${b.tone ?? ""}">${esc(b.text)}</p>`;
    case "head": return `<h4 class="${b.tone ?? ""}">${esc(b.text)}</h4>`;
    case "list": return `${b.head ? `<h4 class="${b.tone ?? ""}">${esc(b.head)}</h4>` : ""}<ul class="${b.tone ?? ""}">${b.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    case "kv": return `<table class="kv">${b.rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>`;
    case "charts": return `<div class="charts">${b.charts.map((c) => chartHtml(c.title, c.cells, c.lagnaTag)).join("")}</div>`;
    case "timeline": return `${b.head ? `<h4>${esc(b.head)}</h4>` : ""}<div class="tl">${b.items.map((e) =>
      `<div class="tl-row ${e.good ? "good" : "care"}${e.now ? " now" : ""}"><div class="tl-when"><b>${e.good ? "✔" : "⚠"} ${esc(e.years)}</b>${e.ages ? `<span>${esc(e.ages)}</span>` : ""}</div><div class="tl-what">${esc(e.text)}${e.why ? `<small>${esc(e.why)}</small>` : ""}</div></div>`).join("")}</div>`;
    case "card": return `<section class="card${b.highlight ? " hl" : ""}"><header><div><h3>${esc(b.title)}</h3>${b.sub ? `<div class="sub">${esc(b.sub)}</div>` : ""}</div>${b.badge ? `<span class="badge ${b.badge.tone}">${esc(b.badge.label)}</span>` : ""}</header>${b.blocks.map(blockHtml).join("")}</section>`;
  }
}

const ORNAMENT = (() => {
  const glyphs = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
  const ring = glyphs.map((g, i) => {
    const a = ((i * 30 + 15 - 90) * Math.PI) / 180;
    return `<text x="${(Math.cos(a) * 82).toFixed(1)}" y="${(Math.sin(a) * 82 + 5).toFixed(1)}" text-anchor="middle">${g}︎</text>`;
  }).join("");
  const spokes = Array.from({ length: 12 }, (_, i) => {
    const a = ((i * 30 - 90) * Math.PI) / 180;
    return `<line x1="${(Math.cos(a) * 70).toFixed(1)}" y1="${(Math.sin(a) * 70).toFixed(1)}" x2="${(Math.cos(a) * 96).toFixed(1)}" y2="${(Math.sin(a) * 96).toFixed(1)}"/>`;
  }).join("");
  return `<svg class="orn" viewBox="-100 -100 200 200" aria-hidden="true"><g class="ln"><circle r="96"/><circle r="70"/><circle r="44"/>${spokes}</g><g class="gl">${ring}</g><circle r="18" class="sun"/><text y="9" text-anchor="middle" class="om">ॐ</text></svg>`;
})();

const CSS = `
@page { size: A4; margin: 14mm 13mm 16mm; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; color: #22263A; font: 11.5pt/1.55 "Segoe UI", "Noto Sans", "Noto Sans Telugu", "Noto Sans Tamil", "Nirmala UI", system-ui, sans-serif; }
h1, h2, h3, h4 { font-family: Georgia, "Noto Serif", "Noto Sans Telugu", "Noto Sans Tamil", "Nirmala UI", serif; color: #1D1650; margin: 0; }
p { margin: 4px 0; } p.muted, .sub { color: #5D6280; } p.strong { font-weight: 700; }
.cover { height: 260mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; page-break-after: always;
  background: radial-gradient(ellipse at 50% 30%, #2A1F6B 0%, #120E3A 55%, #0A0B24 100%); color: #F4EFE2; border-radius: 6mm; padding: 18mm; }
.cover .orn { width: 62mm; height: 62mm; margin-bottom: 8mm; }
.orn .ln { fill: none; stroke: #E8B04B; stroke-width: .8; opacity: .7; } .orn .gl text { fill: #F2CE85; font-size: 14px; font-family: "Segoe UI Symbol", "Noto Sans Symbols", serif; }
.orn .sun { fill: #E8B04B; opacity: .25; } .orn .om { fill: #FFE3A3; font-size: 22px; }
.cover .brand { font-family: Georgia, serif; letter-spacing: .3em; font-size: 30pt; color: #F2CE85; margin: 0; }
.cover .brand-sub { color: #BFB6F5; font-style: italic; margin-top: 2mm; }
.cover h1 { color: #FFFFFF; font-size: 22pt; margin-top: 12mm; }
.cover .subtitle { color: #C8CAE3; margin-top: 2mm; }
.cover table { margin: 10mm auto 0; border-collapse: collapse; min-width: 110mm; text-align: left; }
.cover th, .cover td { padding: 2.2mm 4mm; border-bottom: 1px solid rgba(232,176,75,.35); color: #F4EFE2; }
.cover th { color: #E8B04B; font-weight: 600; white-space: nowrap; }
.cover .gen { margin-top: 10mm; color: #8F94BC; font-size: 9.5pt; }
.sec { margin-top: 6mm; } .sec.np { page-break-before: always; margin-top: 0; }
.sec > h2 { font-size: 16pt; padding-bottom: 2mm; margin-bottom: 3mm; border-bottom: 2px solid #E8B04B; }
.sec > .intro { color: #5D6280; margin-bottom: 3mm; }
.card { border: 1px solid #DAD6EE; border-radius: 3mm; padding: 3.5mm 4.5mm; margin: 0 0 3.5mm; page-break-inside: avoid; break-inside: avoid; background: #FFFFFF; }
.card.hl { border: 1.5px solid #E8B04B; background: #FFFBF0; }
.card header { display: flex; justify-content: space-between; align-items: flex-start; gap: 4mm; margin-bottom: 1.5mm; }
.card h3 { font-size: 13pt; }
h4 { font-size: 10.5pt; margin: 3mm 0 1mm; color: #3A2F8F; } h4.good { color: #2C7A4B; } h4.care { color: #B5602F; }
ul { margin: 1mm 0 1mm 5mm; padding: 0; } li { margin: .8mm 0; }
.badge { flex: none; font-size: 9pt; font-weight: 700; color: #fff; border-radius: 99px; padding: 1mm 3mm; white-space: nowrap; }
.badge.excellent { background: #2F9E6A; } .badge.good { background: #4C8F63; } .badge.mixed { background: #B8892F; } .badge.care { background: #C8682F; } .badge.challenging { background: #B8463E; }
table.kv { width: 100%; border-collapse: collapse; margin: 1mm 0; } table.kv th, table.kv td { text-align: left; padding: 1.6mm 2mm; border-bottom: 1px solid #ECEAF5; vertical-align: top; }
table.kv th { width: 42%; color: #5D6280; font-weight: 600; }
.charts { display: flex; gap: 6mm; justify-content: center; flex-wrap: wrap; page-break-inside: avoid; break-inside: avoid; margin: 2mm 0 4mm; }
.chart { margin: 0; width: 84mm; }
.c-grid { display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(4, 20mm); border: 1.2px solid #3A2F8F; }
.c-cell { border: .6px solid #9C95CF; padding: 1mm 1.4mm; display: flex; flex-direction: column; font-size: 8pt; position: relative; }
.c-cell.lagna { background: #F1ECFF; }
.c-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1mm; }
.c-no { font-size: 6.5pt; font-weight: 800; color: #4B3FA0; background: #ECE8FF; border-radius: 6pt; min-width: 9pt; text-align: center; padding: 0 1.2pt; }
.c-cell.lagna .c-no { background: #E8B04B; color: #1A1240; }
.c-sign { color: #6B6F8F; font-size: 7pt; } .c-tag { color: #B07A1E; font-weight: 700; font-size: 7pt; }
.c-pl { margin-top: auto; font-weight: 800; color: #1D1650; font-size: 9pt; }
.c-mid { grid-column: 2 / 4; grid-row: 2 / 4; display: flex; align-items: center; justify-content: center; font-family: Georgia, serif; color: #B07A1E; font-weight: 700; background: #FBF8EE; border: .6px solid #9C95CF; }
.tl { margin: 1mm 0; } .tl-row { display: flex; gap: 4mm; padding: 1.6mm 0 1.6mm 3mm; border-left: 2px solid #C9C4EA; margin: 1.2mm 0; break-inside: avoid; }
.tl-row.good { border-left-color: #4C8F63; } .tl-row.care { border-left-color: #C8682F; } .tl-row.now { background: #FFF8E6; }
.tl-when { flex: none; width: 32mm; } .tl-when b { display: block; } .tl-row.good b { color: #2C7A4B; } .tl-row.care b { color: #B5602F; }
.tl-when span, .tl-what small { display: block; color: #6B6F8F; font-size: 8.5pt; }
.disclaimer { margin-top: 8mm; padding: 3mm 4mm; border-radius: 2mm; background: #F5F3FB; color: #5D6280; font-size: 9pt; page-break-inside: avoid; }
.foot { text-align: center; color: #8F94BC; font-size: 8.5pt; margin-top: 4mm; }
`;

export function reportHtml(doc: ReportDoc): string {
  const generated = new Date().toLocaleDateString(doc.locale === "te" ? "te-IN" : doc.locale === "ta" ? "ta-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" });
  const cover = `<div class="cover">${ORNAMENT}<div class="brand">GRAHAVANI</div><div class="brand-sub">${esc(doc.brandLine)}</div>
    <h1>${esc(doc.title)}</h1><div class="subtitle">${esc(doc.subtitle)}</div>
    <table>${doc.meta.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</table>
    <div class="gen">${esc(doc.generatedLabel)}: ${esc(generated)}</div></div>`;
  const sections = doc.sections.filter((s) => s.blocks.length).map((s) =>
    `<div class="sec${s.newPage ? " np" : ""}"><h2>${esc(s.title)}</h2>${s.intro ? `<div class="intro">${esc(s.intro)}</div>` : ""}${s.blocks.map(blockHtml).join("")}</div>`).join("");
  return `<!DOCTYPE html><html lang="${doc.locale}"><head><meta charset="utf-8"><title>${esc(doc.filename)}</title><style>${CSS}</style></head>
<body>${cover}${sections}<div class="disclaimer">${esc(doc.disclaimer)}</div><div class="foot">Grahavani · ${esc(doc.brandLine)}</div></body></html>`;
}

/** Open the print window for a report (web only). The PDF file name comes from the document title. */
export function printReport(doc: ReportDoc): boolean {
  if (typeof document === "undefined") return false;
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  Object.assign(frame.style, { position: "fixed", right: "0", bottom: "0", width: "0", height: "0", border: "0", visibility: "hidden" });
  document.body.appendChild(frame);
  const win = frame.contentWindow;
  const d = frame.contentDocument;
  if (!win || !d) { frame.remove(); return false; }
  d.open(); d.write(reportHtml(doc)); d.close();
  const pageTitle = document.title;
  const cleanup = () => { document.title = pageTitle; window.setTimeout(() => frame.remove(), 1000); };
  const go = () => {
    document.title = doc.filename; // Chrome and Edge name the saved PDF after this title
    win.focus();
    win.addEventListener("afterprint", cleanup, { once: true });
    win.print();
    window.setTimeout(() => { document.title = pageTitle; }, 3000);
  };
  // Wait for the Telugu/Tamil fonts to be ready so nothing prints in a fallback font.
  const fonts = (d as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
  window.setTimeout(() => (fonts ? fonts.ready.then(go, go) : go()), 150);
  return true;
}
