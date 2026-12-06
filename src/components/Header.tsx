"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";

function formatISTTime(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

export default function Header() {
  const [time, setTime] = useState<string>("--:--:--");
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    const updateClock = () => {
      setTime(`${formatISTTime(new Date())} IST`);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const ids = site.header.nav.map((item) => item.id);
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const visibleRatios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleRatios.set(
            entry.target.id,
            entry.isIntersecting ? entry.intersectionRatio : 0
          );
        }

        let bestId = activeId;
        let bestRatio = -1;
        for (const id of ids) {
          const ratio = visibleRatios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }
        if (bestRatio > 0) {
          setActiveId(bestId);
        }
      },
      {
        rootMargin: "-25% 0px -45% 0px",
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    for (const section of sections) {
      observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="gutter mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em]">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-fg"
          />
          <span className="truncate">{site.header.location}</span>
          <span className="text-muted tabular-nums" aria-label="Local time in IST">
            {time}
          </span>
        </div>

        <nav aria-label="Primary navigation" className="shrink-0">
          <ul className="flex items-center gap-3 sm:gap-6">
            {site.header.nav.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    className={`inline-block py-1 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "border-b border-fg font-semibold text-fg"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
