"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/data/site";

export default function Header() {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    if (pathname === "/about") {
      setActiveId("about");
      return;
    }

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
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg">
      <div className="gutter mx-auto flex h-14 max-w-[1440px] items-center justify-end gap-3">
        <nav aria-label="Primary navigation" className="shrink-0">
          <ul className="flex items-center gap-3 sm:gap-6">
            {site.header.nav.map((item) => {
              const isActive =
                pathname === "/about"
                  ? item.id === "about"
                  : activeId === item.id;
              const href =
                item.id === "about"
                  ? "/about"
                  : pathname === "/"
                  ? `#${item.id}`
                  : `/#${item.id}`;
              return (
                <li key={item.id}>
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-block py-1 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                      isActive
                        ? "border-b border-fg font-semibold text-fg"
                        : "text-muted hover:text-fg"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
