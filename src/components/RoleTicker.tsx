"use client";

import { useEffect, useState } from "react";

interface RoleTickerProps {
  roles: readonly string[];
}

export default function RoleTicker({ roles }: RoleTickerProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [charCount, setCharCount] = useState(roles[0]?.length ?? 0);
  const [phase, setPhase] = useState<"pausing" | "deleting" | "typing">(
    "pausing"
  );
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (roles.length <= 1) return;

    const currentRole = roles[roleIndex] ?? "";

    if (reducedMotion) {
      setCharCount(currentRole.length);
      const timer = window.setTimeout(() => {
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }, 3200);
      return () => window.clearTimeout(timer);
    }

    let timer: number;

    if (phase === "typing") {
      if (charCount < currentRole.length) {
        timer = window.setTimeout(() => {
          setCharCount((c) => c + 1);
        }, 72);
      } else {
        timer = window.setTimeout(() => {
          setPhase("pausing");
        }, 1800);
      }
    } else if (phase === "pausing") {
      timer = window.setTimeout(() => {
        setPhase("deleting");
      }, 1600);
    } else {
      // deleting
      if (charCount > 0) {
        timer = window.setTimeout(() => {
          setCharCount((c) => c - 1);
        }, 40);
      } else {
        timer = window.setTimeout(() => {
          setRoleIndex((prev) => (prev + 1) % roles.length);
          setPhase("typing");
        }, 280);
      }
    }

    return () => window.clearTimeout(timer);
  }, [charCount, phase, reducedMotion, roleIndex, roles]);

  const currentRole = roles[roleIndex] ?? "";
  const visibleText = currentRole.slice(0, charCount);

  return (
    <div className="flex w-full flex-col items-center text-center">
      <span className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-muted sm:text-[11px]">
        Skills
      </span>
      <span className="sr-only" aria-live="polite">
        {currentRole}
      </span>
      <p
        aria-hidden="true"
        className="font-display min-h-[1em] text-2xl uppercase leading-none tracking-[0.03em] text-fg sm:text-4xl md:text-5xl"
      >
        {visibleText}
        {!reducedMotion ? (
          <span className="ml-1 inline-block h-[0.78em] w-[2px] translate-y-[0.05em] animate-pulse bg-fg" />
        ) : null}
      </p>
    </div>
  );
}
