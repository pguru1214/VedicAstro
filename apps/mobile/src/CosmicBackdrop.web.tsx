// Deep-space backdrop for the web: drifting nebulae, a twinkling star field and the odd shooting star.
// "intense" is for the login screen; the default is calmer so it never competes with chart text.
import { useEffect, useRef } from "react";

const CSS = `
.jy-sky { position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
  background: radial-gradient(ellipse at 20% 10%, #1B1650 0%, transparent 55%),
              radial-gradient(ellipse at 85% 90%, #102A4C 0%, transparent 50%),
              linear-gradient(180deg, #050716 0%, #080B22 55%, #0B0A26 100%); }
.jy-sky canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.jy-nebula { position: absolute; border-radius: 50%; filter: blur(70px); mix-blend-mode: screen; will-change: transform; }
.jy-nebula.a { width: 52vmax; height: 52vmax; left: -14vmax; top: -16vmax; background: radial-gradient(circle, rgba(112,89,224,.55), transparent 65%); animation: jyDriftA 38s ease-in-out infinite alternate; }
.jy-nebula.b { width: 46vmax; height: 46vmax; right: -12vmax; bottom: -18vmax; background: radial-gradient(circle, rgba(31,163,184,.38), transparent 65%); animation: jyDriftB 44s ease-in-out infinite alternate; }
.jy-nebula.c { width: 34vmax; height: 34vmax; left: 46%; top: 30%; background: radial-gradient(circle, rgba(232,140,58,.22), transparent 65%); animation: jyDriftC 52s ease-in-out infinite alternate; }
.jy-sky.calm .jy-nebula { opacity: .45; }
@keyframes jyDriftA { to { transform: translate(8vmax, 6vmax) scale(1.12); } }
@keyframes jyDriftB { to { transform: translate(-7vmax, -5vmax) scale(1.08); } }
@keyframes jyDriftC { to { transform: translate(-10vmax, 8vmax) scale(.9); } }
@media (prefers-reduced-motion: reduce) { .jy-nebula { animation: none !important; } }
`;

type Star = { x: number; y: number; r: number; base: number; speed: number; phase: number; hue: number };
type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

export function CosmicBackdrop({ intense = false }: { intense?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let stars: Star[] = [];
    let meteors: Meteor[] = [];
    let frame = 0;
    let w = 0, h = 0;

    const seed = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round((w * h) / (intense ? 2600 : 4200));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() < 0.08 ? 1.2 + Math.random() * 1.1 : 0.3 + Math.random() * 0.8,
        base: 0.25 + Math.random() * 0.6, speed: 0.4 + Math.random() * 1.6, phase: Math.random() * Math.PI * 2,
        hue: Math.random() < 0.2 ? 40 : Math.random() < 0.35 ? 220 : 0, // a few golden and blue stars
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const time = t / 1000;
      for (const s of stars) {
        const twinkle = still ? s.base : s.base + Math.sin(time * s.speed + s.phase) * 0.35;
        const alpha = Math.max(0.05, Math.min(1, twinkle));
        // slow parallax drift towards the left, like the sky turning
        const x = still ? s.x : (s.x - time * s.r * 2.2 + w) % w;
        ctx.beginPath();
        ctx.fillStyle = s.hue ? `hsla(${s.hue}, 90%, 80%, ${alpha})` : `rgba(255, 252, 240, ${alpha})`;
        ctx.arc(x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.3) { // soft glow on the brightest stars
          ctx.beginPath();
          ctx.fillStyle = `rgba(255, 240, 200, ${alpha * 0.12})`;
          ctx.arc(x, s.y, s.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!still && Math.random() < (intense ? 0.012 : 0.003)) {
        meteors.push({ x: Math.random() * w * 0.8 + w * 0.2, y: Math.random() * h * 0.4, vx: -(6 + Math.random() * 5), vy: 2.5 + Math.random() * 2, life: 1 });
      }
      meteors = meteors.filter((m) => m.life > 0);
      for (const m of meteors) {
        const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
        grad.addColorStop(0, `rgba(255, 236, 190, ${m.life})`);
        grad.addColorStop(1, "rgba(255, 236, 190, 0)");
        ctx.strokeStyle = grad; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
        m.x += m.vx; m.y += m.vy; m.life -= 0.018;
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    seed();
    frame = requestAnimationFrame(draw);
    const onResize = () => { seed(); if (still) draw(0); };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", onResize); };
  }, [intense]);

  return <div className={`jy-sky${intense ? "" : " calm"}`} aria-hidden="true">
    <style>{CSS}</style>
    <div className="jy-nebula a" /><div className="jy-nebula b" /><div className="jy-nebula c" />
    <canvas ref={canvasRef} />
  </div>;
}
