"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useStill } from "./motion";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Drawn = { w: number; h: number; d: string; size: number; xs: number[] };
const STEPS = 160;
const tube: [width: number, colour: string, shift: number][] = [
  [1, "#a8640c", 0],
  [0.92, "#ba7413", 0],
  [0.82, "#cb861b", 0.01],
  [0.7, "#d99725", 0.02],
  [0.56, "#e3a634", 0.04],
  [0.4, "#ebb548", 0.06],
  [0.22, "#f1c45f", 0.08],
];

/**
 * Honey running down behind whatever is inside. It bends through every [data-bend] element and
 * comes down as far as the page has been scrolled. Purely decoration, so it's drawn once the page is up.
 */
export function HoneyLine({ start, size = [18, 58], children, className }: { /** Where it comes in, in hundredths of the width. */ start: number; /** Thickness on a phone and on a wide screen. */ size?: [number, number]; children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useId();
  const still = useStill();
  const [line, setLine] = useState<Drawn | null>(null);

  useEffect(() => {
    const el = box.current!;
    const measure = () => {
      const area = el.getBoundingClientRect();
      if (!area.width) return;
      const points = [{ x: (area.width * start) / 100, y: 0 }];
      el.querySelectorAll<HTMLElement>("[data-bend]").forEach((b) => {
        const r = b.getBoundingClientRect();
        if (r.width || r.height) points.push({ x: r.left - area.left + r.width / 2, y: r.top - area.top + r.height / 2 });
      });
      if (points.length < 2) return;
      const d = points.reduce((path, p, i) => {
        if (!i) return `M${p.x} ${p.y - 40}V${p.y}`;
        const q = points[i - 1];
        const pull = (p.y - q.y) * 0.52;
        return `${path}C${q.x} ${q.y + pull} ${p.x} ${p.y - pull} ${p.x} ${p.y}`;
      }, "");
      // Where the honey is at each height, for the drop at its tip.
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      const total = path.getTotalLength();
      const xs: number[] = [];
      let at = 0;
      for (let i = 0; i <= STEPS; i++) {
        const y = (area.height * i) / STEPS;
        let p = path.getPointAtLength(at);
        while (p.y < y && at < total) p = path.getPointAtLength((at += 6));
        xs.push(p.x);
      }
      const t = Math.min(1, Math.max(0, (area.width - 390) / 1050));
      setLine({ w: area.width, h: area.height, d, size: size[0] + (size[1] - size[0]) * t, xs });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
    // The sizes never change after the first render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start]);

  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.8", "end 0.62"] });
  const eased = useSpring(scrollYProgress, { visualDuration: 0.3, bounce: 0 });
  const p = useTransform(still ? scrollYProgress : eased, (v) => (still ? 1 : v));
  // The tip: where it is, and which way it's heading.
  const tip = (v: number) => {
    if (!line) return { x: 0, y: 0, tx: 0, ty: 1 };
    const f = Math.min(1, Math.max(0, v)) * STEPS;
    const i = Math.min(STEPS - 1, Math.floor(f));
    const dx = line.xs[i + 1] - line.xs[i];
    const dy = line.h / STEPS;
    const long = Math.hypot(dx, dy);
    return { x: line.xs[i] + dx * (f - i), y: (line.h * f) / STEPS, tx: dx / long, ty: dy / long };
  };
  const x = useTransform(p, (v) => tip(v).x);
  const y = useTransform(p, (v) => tip(v).y);
  const rotate = useTransform(p, (v) => (Math.atan2(-tip(v).tx, tip(v).ty) * 180) / Math.PI);
  // Cut square across the stream at the tip, so the drop always covers the end of it.
  const clip = useTransform(p, (v) => {
    const { x, y, tx, ty } = tip(v);
    const far = 9000;
    const at = (side: number, back: number) => `${x - ty * side * far - tx * back * far}px ${y + tx * side * far - ty * back * far}px`;
    return `polygon(${at(1, 0)}, ${at(-1, 0)}, ${at(-1, 1)}, ${at(1, 1)})`;
  });
  const drop = useTransform(p, [0, 0.01, 0.985, 1], [0, 1, 1, 0]);

  return (
    <div ref={box} className={cn("relative", className)}>
      {line && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-1">
          <motion.div className="absolute inset-0 will-change-[clip-path]" style={{ clipPath: clip }}>
            <svg width={line.w} height={line.h} className="block overflow-visible" fill="none">
              <defs>
                <pattern id={id} width="1100" height="1238" patternUnits="userSpaceOnUse" patternTransform={`scale(${Math.max(0.16, line.size / 150)} ${Math.max(0.5, line.size / 50)})`}>
                  <image href="/images/fa/flow-tile.webp" width="1100" height="1238" />
                </pattern>
              </defs>
              <path d={line.d} stroke="#5a3208" strokeOpacity="0.16" strokeWidth={line.size * 1.05} transform={`translate(${line.size * 0.14} ${line.size * 0.2})`} />
              {/* From the dark rim to the light that comes through the middle, off to one side. */}
              {tube.map(([width, colour, shift]) => (
                <path key={colour} d={line.d} stroke={colour} strokeWidth={line.size * width} transform={`translate(${line.size * shift} 0)`} />
              ))}
              <path d={line.d} stroke={`url(#${id})`} strokeOpacity="0.32" strokeWidth={line.size * 0.86} />
              <path d={line.d} stroke="#fff6da" strokeOpacity="0.85" strokeLinecap="round" strokeWidth={line.size * 0.07} transform={`translate(${-line.size * 0.27} 0)`} />
            </svg>
          </motion.div>
          <motion.span className="absolute top-0 left-0 size-0" style={{ x, y, rotate, opacity: drop }}>
            <span
              className="absolute block rotate-45 rounded-[14%_50%_50%_50%] bg-[radial-gradient(circle_at_40%_62%,#f3c867_0_12%,#e3a634_42%,#c17c16_72%,#a8640c)] shadow-[4px_4px_10px_-2px_rgb(90_50_8/0.45)]"
              style={{ width: line.size * 1.28, height: line.size * 1.28, left: line.size * -0.64, top: line.size * -0.72 }}
            />
          </motion.span>
        </div>
      )}
      {children}
    </div>
  );
}
