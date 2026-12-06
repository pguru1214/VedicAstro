// Reveal (web): content rises and fades in as it scrolls into view (GSAP + IntersectionObserver).
// It animates the first level that holds several blocks (cards, rows), at most 40 of them, and shows
// everything at once for people who prefer reduced motion.
import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export function Reveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let level: Element = el;
    while (level.children.length === 1 && level.firstElementChild) level = level.firstElementChild;
    // One level deeper for big blocks (a tab's content holds the cards we want to stagger).
    const items = Array.from(level.children)
      .flatMap((child) => (child.children.length > 3 ? Array.from(child.children) : [child]))
      .slice(0, 40) as HTMLElement[];
    if (!items.length) return;
    gsap.set(items, { opacity: 0, y: 22 });
    const io = new IntersectionObserver((entries) => {
      const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
      if (!shown.length) return;
      shown.forEach((t) => io.unobserve(t));
      gsap.to(shown, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.07, clearProps: "transform,opacity" });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
    items.forEach((t) => io.observe(t));
    return () => { io.disconnect(); gsap.set(items, { clearProps: "transform,opacity" }); };
  }, []);
  return <div ref={root} style={{ display: "contents" }}>{children}</div>;
}
