// Spotlight card (web): a glass card with a soft light that follows the pointer, a slight 3D tilt
// and a lift on hover. Children are ordinary React Native views.
import React, { useEffect, useRef } from "react";
import gsap from "gsap";

export type SpotlightProps = { children: React.ReactNode; onPress?: () => void; tone?: "gold" | "violet" | "teal" | "rose"; grow?: number; label?: string; disabled?: boolean };
const TONE = { gold: "232,176,75", violet: "139,123,255", teal: "56,200,190", rose: "240,141,192" };

export function Spotlight({ children, onPress, tone = "violet", grow = 1, label, disabled }: SpotlightProps) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rx = gsap.quickTo(node, "rotationX", { duration: 0.5, ease: "power3.out" });
    const ry = gsap.quickTo(node, "rotationY", { duration: 0.5, ease: "power3.out" });
    const lift = gsap.quickTo(node, "y", { duration: 0.4, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      const b = node.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      node.style.setProperty("--mx", `${x * 100}%`);
      node.style.setProperty("--my", `${y * 100}%`);
      ry((x - 0.5) * 7); rx(-(y - 0.5) * 7); lift(-4);
    };
    const leave = () => { rx(0); ry(0); lift(0); };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => { node.removeEventListener("pointermove", move); node.removeEventListener("pointerleave", leave); };
  }, []);
  return <div style={{ flex: `${grow} 1 240px`, minWidth: 0, perspective: 900, display: "flex" }}>
    <style>{CSS}</style>
    <div ref={el} className={`sp-card${disabled ? " sp-off" : ""}`} style={{ ["--c" as string]: TONE[tone] }}
      role={onPress ? "button" : undefined} tabIndex={onPress ? 0 : undefined} aria-label={label} aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onPress}
      onKeyDown={(e) => { if (!disabled && onPress && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onPress(); } }}>
      <div className="sp-glow" />
      <div className="sp-inner">{children}</div>
    </div>
  </div>;
}

const CSS = `
.sp-card { position: relative; flex: 1; border-radius: 22px; padding: 1px; cursor: pointer; transform-style: preserve-3d; will-change: transform;
  background: linear-gradient(140deg, rgba(var(--c), .55), rgba(255,255,255,.06) 40%, rgba(var(--c), .25)); transition: box-shadow .3s; }
.sp-card:hover { box-shadow: 0 24px 60px rgba(0,0,0,.45), 0 0 40px rgba(var(--c), .16); }
.sp-card:focus-visible { outline: 3px solid #F7D58A; outline-offset: 3px; }
.sp-inner { position: relative; height: 100%; border-radius: 21px; padding: 18px; background: linear-gradient(160deg, rgba(20,24,64,.92), rgba(9,12,34,.94)); overflow: hidden; }
.sp-glow { position: absolute; inset: 0; border-radius: 22px; pointer-events: none; z-index: 1; opacity: 0; transition: opacity .3s;
  background: radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(var(--c), .20), transparent 45%); }
.sp-card:hover .sp-glow { opacity: 1; }
.sp-off { cursor: default; } .sp-off .sp-inner::after { content: ""; position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(110deg, transparent 30%, rgba(247,213,138,.10) 50%, transparent 70%); background-size: 250% 100%; animation: sp-shim 3.2s ease-in-out infinite; }
@keyframes sp-shim { from { background-position: 120% 0; } to { background-position: -120% 0; } }
@media (prefers-reduced-motion: reduce) { .sp-off .sp-inner::after { animation: none; } }
`;
