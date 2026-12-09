"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";

const HEADER_OFFSET = 56; // matches Header h-14 (3.5rem)

export default function Experience() {
  const wrapperRef = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const items = site.experience.items;
  const total = items.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setReducedMotion(true);
      setProgress(1);
      return;
    }

    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const computeTarget = () => {
      const el = wrapperRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const pinnedViewport = Math.max(1, vh - HEADER_OFFSET);
      const scrollable = Math.max(1, rect.height - pinnedViewport);
      const scrolled = Math.max(0, HEADER_OFFSET - rect.top);
      targetProgress = Math.max(0, Math.min(1, scrolled / scrollable));
    };

    const tick = () => {
      computeTarget();
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) > 0.001) {
        currentProgress += diff * 0.14;
        setProgress(currentProgress);
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        setProgress(currentProgress);
        rafId = 0;
      }
    };

    const onScroll = () => {
      computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const revealedCount = reducedMotion
    ? total
    : items.filter((_, idx) => progress >= 0.04 + (idx / total) * 0.85).length;

  return (
    <section
      ref={wrapperRef}
      id="experience"
      aria-label={site.experience.label}
      className="relative border-t border-line"
      style={{
        height: reducedMotion ? "auto" : `${100 + total * 45}vh`,
      }}
    >
      <div className="sticky top-14 flex min-h-[calc(100vh-3.5rem)] flex-col justify-center py-8 sm:py-10">
        <div className="gutter mx-auto w-full max-w-[1440px]">
          {/* Section Header */}
          <div className="mb-8 flex items-center justify-between border-b border-line pb-3">
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
              {site.experience.label}
            </h2>
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted tabular-nums">
              {String(revealedCount).padStart(2, "0")} /{" "}
              {String(total).padStart(2, "0")}
            </span>
          </div>

          {/* Vertical Experience List with Vertical Progress Line */}
          <div className="relative pl-9 sm:pl-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-[11px] top-2 w-[2px] bg-line sm:left-[19px]"
            >
              <div
                className="w-full bg-[#f97316]"
                style={{ height: `${(progress * 100).toFixed(2)}%` }}
              />
            </div>

            <div className="divide-y divide-line/60">
              {items.map((item, idx) => {
                const threshold = 0.04 + (idx / total) * 0.85;
                const revealed = reducedMotion || progress >= threshold;

                return (
                  <article
                    key={`${item.step}-${item.role}`}
                    className={`group relative grid grid-cols-1 gap-2 py-3.5 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:py-4 md:grid-cols-12 md:items-center md:gap-6 ${
                      revealed
                        ? "translate-y-0 opacity-100"
                        : "pointer-events-none translate-y-5 opacity-0"
                    }`}
                  >
                    {/* Square numbered badge on the vertical line */}
                    <span
                      className={`absolute -left-9 top-4 z-10 inline-flex h-6 w-6 items-center justify-center text-[11px] font-semibold tabular-nums transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:-left-14 md:top-1/2 md:-translate-y-1/2 ${
                        revealed
                          ? "scale-100 bg-[#f97316] text-white"
                          : "scale-75 border border-line bg-bg text-muted"
                      }`}
                    >
                      {item.step}
                    </span>

                    {/* Year & Company */}
                    <div className="flex flex-col gap-0.5 md:col-span-3">
                      <span className="font-display text-2xl leading-none tracking-tight text-[#f97316] tabular-nums sm:text-3xl">
                        {item.year}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                        {item.period}
                      </span>
                    </div>

                    {/* Role & Company */}
                    <div className="md:col-span-4">
                      <h3 className="text-base font-semibold tracking-tight text-fg transition-colors duration-300 group-hover:text-[#f97316] sm:text-lg">
                        {item.role}
                      </h3>
                      <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
                        {item.company}
                      </p>
                    </div>

                    {/* Concise Description + Tags */}
                    <div className="flex flex-col gap-1.5 md:col-span-5">
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        {item.description}
                      </p>
                      <ul className="flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <li
                            key={tag}
                            className="border border-line px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-muted"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
