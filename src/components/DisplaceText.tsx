"use client";

import { useEffect, useRef } from "react";

interface DisplaceTextProps {
  text: string;
  className?: string;
}

const RADIUS = 200;

export default function DisplaceText({
  text,
  className = "",
}: DisplaceTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;
    let rafId = 0;

    const resetLetters = () => {
      for (let i = 0; i < letterRefs.current.length; i++) {
        const el = letterRefs.current[i];
        if (!el) continue;
        el.style.transform = "translate3d(0px, 0px, 0px) rotate(0deg) scale(1)";
      }
    };

    const updateLetters = () => {
      rafId = 0;
      if (!pointerActive) {
        resetLetters();
        return;
      }

      for (let i = 0; i < letterRefs.current.length; i++) {
        const el = letterRefs.current[i];
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - pointerX;
        const dy = cy - pointerY;
        const dist = Math.hypot(dx, dy);

        if (dist < RADIUS && dist > 0.001) {
          const factor = 1 - dist / RADIUS;
          const strength = factor * factor;
          const push = 38 * strength;
          const tx = (dx / dist) * push;
          const ty = (dy / dist) * push;
          const rot = ((i % 2 === 0 ? 1 : -1) * 14 * strength).toFixed(2);
          const scale = (1 + 0.14 * strength).toFixed(3);
          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0px) rotate(${rot}deg) scale(${scale})`;
        } else {
          el.style.transform =
            "translate3d(0px, 0px, 0px) rotate(0deg) scale(1)";
        }
      }
    };

    const scheduleUpdate = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(updateLetters);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.buttons === 0) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      scheduleUpdate();
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      scheduleUpdate();
    };

    const clearPointer = () => {
      pointerActive = false;
      scheduleUpdate();
    };

    container.addEventListener("pointerdown", handlePointerDown);
    container.addEventListener("pointermove", handlePointerMove);
    container.addEventListener("pointerup", clearPointer);
    container.addEventListener("pointercancel", clearPointer);
    container.addEventListener("pointerleave", clearPointer);

    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerup", clearPointer);
      container.removeEventListener("pointercancel", clearPointer);
      container.removeEventListener("pointerleave", clearPointer);
    };
  }, [text]);

  const words = text.split(" ");
  let letterIndex = 0;

  return (
    <div
      ref={containerRef}
      aria-label={text}
      className={`touch-pan-y select-none ${className}`}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex flex-wrap gap-x-[0.26em]">
        {words.map((word, wIdx) => (
          <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
            {Array.from(word).map((char) => {
              const currentIdx = letterIndex++;
              return (
                <span
                  key={currentIdx}
                  ref={(el) => {
                    letterRefs.current[currentIdx] = el;
                  }}
                  className="inline-block transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
                >
                  {char}
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </div>
  );
}
