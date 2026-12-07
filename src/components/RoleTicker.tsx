"use client";

import { useEffect, useRef, useState } from "react";

interface RoleTickerProps {
  roles: readonly string[];
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export default function RoleTicker({ roles }: RoleTickerProps) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [lockedText, setLockedText] = useState(roles[0] ?? "");
  const [scrambledText, setScrambledText] = useState("");
  const [scanning, setScanning] = useState(false);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (roles.length <= 1) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const decodeToRole = (target: string) => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }

      if (motionQuery.matches) {
        setLockedText(target);
        setScrambledText("");
        setScanning(false);
        return;
      }

      const start = performance.now();
      const duration = 1400;
      const len = target.length;
      let lastFlip = 0;
      let currentTail = "";
      setScanning(true);

      const frame = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const revealedCount = Math.floor(progress * len);

        setLockedText(target.slice(0, revealedCount));

        if (now - lastFlip >= 45 || currentTail.length !== len - revealedCount) {
          lastFlip = now;
          let tail = "";
          for (let i = revealedCount; i < len; i++) {
            const ch = target[i];
            tail +=
              ch === " "
                ? " "
                : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          currentTail = tail;
          setScrambledText(tail);
        }

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          setLockedText(target);
          setScrambledText("");
          setScanning(false);
          rafRef.current = 0;
        }
      };

      rafRef.current = requestAnimationFrame(frame);
    };

    const interval = window.setInterval(() => {
      setRoleIndex((prev) => {
        const nextIdx = (prev + 1) % roles.length;
        decodeToRole(roles[nextIdx] ?? "");
        return nextIdx;
      });
    }, 3600);

    return () => {
      window.clearInterval(interval);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [roles]);

  const currentRole = roles[roleIndex] ?? "";

  return (
    <div className="flex w-full flex-col items-center text-center">
      <span className="mb-2 text-[10px] font-medium uppercase tracking-[0.22em] text-muted sm:text-[11px]">
        Skills
      </span>
      <span className="sr-only" aria-live="polite">
        {currentRole}
      </span>
      <div className="relative h-[2.4em] w-full overflow-hidden text-2xl sm:h-[1.3em] sm:text-3xl md:text-4xl lg:text-5xl">
        <p
          aria-hidden="true"
          className="font-display absolute inset-0 flex items-center justify-center uppercase leading-none tracking-[0.03em] text-fg"
        >
          <span className="inline-flex flex-wrap items-baseline justify-center">
            <span>{lockedText}</span>
            {scanning ? (
              <span
                aria-hidden="true"
                className="mx-[1px] inline-block h-[0.72em] w-[2px] bg-fg"
              />
            ) : null}
            {scrambledText ? (
              <span className="text-muted">
                {Array.from(scrambledText).map((ch, idx) =>
                  ch === " " ? (
                    <span key={idx} className="inline-block w-[0.22em]" />
                  ) : (
                    <span
                      key={idx}
                      className="inline-block w-[0.44em] text-center"
                    >
                      {ch}
                    </span>
                  )
                )}
              </span>
            ) : null}
          </span>
        </p>
      </div>
    </div>
  );
}
