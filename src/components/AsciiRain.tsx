"use client";

import { useEffect, useRef } from "react";

const CHARS = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&*+/<>[]{}";

interface Column {
  y: number;
  prevRow: number;
  speed: number;
  trail: number;
}

interface SplashParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  char: string;
  accent: boolean;
}

export default function AsciiRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    const colSpacing = 10;
    const rowSpacing = 10;
    let columns: Column[] = [];
    const splashes: SplashParticle[] = [];
    let fgColor = "#edece8";
    let isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

    let pointerActive = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let lastTime = performance.now();

    const readTheme = () => {
      fgColor = getComputedStyle(parent).color || "#edece8";
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    };

    const initColumns = () => {
      const rect = parent.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      readTheme();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const numCols = Math.ceil(width / colSpacing);
      const maxRows = Math.ceil(height / rowSpacing);

      columns = Array.from({ length: numCols }, () => {
        const startY = Math.random() * maxRows;
        return {
          y: startY,
          prevRow: Math.floor(startY),
          speed: 0.08 + Math.random() * 0.11,
          trail: 14 + Math.floor(Math.random() * 14),
        };
      });
    };

    const spawnSplash = (x: number, y: number, nearPointer: boolean) => {
      if (splashes.length > 260) return;
      const count = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i++) {
        splashes.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 3.2,
          vy: -(0.8 + Math.random() * 1.9),
          life: 1,
          char: CHARS[Math.floor(Math.random() * CHARS.length)],
          accent: nearPointer || Math.random() < 0.25,
        });
      }
    };

    const drawFrame = (dt: number, animate: boolean) => {
      if (width === 0 || height === 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.font =
        "500 7.5px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const maxRows = Math.floor(height / rowSpacing);
      const numCols = columns.length;
      const hoverRadius = 150;
      const accentColor = isDark ? "#38BDF8" : "#0284C7";

      // Advance rain heads
      for (let c = 0; c < numCols; c++) {
        const col = columns[c];
        const baseX = c * colSpacing + colSpacing / 2;

        if (animate) {
          col.y += col.speed * dt;
          const newHeadRow = Math.floor(col.y);

          // Trigger bottom drop splash when head reaches bottom edge
          if (col.prevRow < maxRows && newHeadRow >= maxRows) {
            const nearPointer =
              pointerActive &&
              Math.hypot(baseX - pointerX, height - pointerY) < hoverRadius;
            spawnSplash(baseX, height - 3, nearPointer);
          }
          col.prevRow = newHeadRow;

          if (col.y - col.trail > maxRows + 1) {
            col.y = -Math.random() * 4;
            col.prevRow = Math.floor(col.y);
            col.speed = 0.08 + Math.random() * 0.11;
          }
        }
      }

      // Draw continuous dense ASCII grid + falling rain trails + hover glow (zero gaps)
      for (let c = 0; c < numCols; c++) {
        const col = columns[c];
        const baseX = c * colSpacing + colSpacing / 2;
        const headRow = Math.floor(col.y);

        for (let row = 0; row <= maxRows; row++) {
          const baseY = row * rowSpacing + rowSpacing / 2;
          const distFromHead = headRow - row;
          const inTrail = distFromHead >= 0 && distFromHead < col.trail;

          let alpha = inTrail
            ? (1 - distFromHead / col.trail) * (distFromHead === 0 ? 0.26 : 0.12)
            : 0.028;
          let useAccent = false;

          if (pointerActive) {
            const dx = baseX - pointerX;
            const dy = baseY - pointerY;
            const dist = Math.hypot(dx, dy);

            if (dist < hoverRadius) {
              const factor = 1 - dist / hoverRadius;
              const strength = factor * factor;
              alpha = Math.min(0.92, alpha + strength * 0.7);
              if (strength > 0.14) {
                useAccent = true;
              }
            }
          }

          const charIdx = Math.abs(
            (c * 31 + row * 17 + Math.floor(col.y * 0.25)) % CHARS.length
          );
          const ch = CHARS[charIdx];

          ctx.globalAlpha = alpha;
          ctx.fillStyle = useAccent ? accentColor : fgColor;
          ctx.fillText(ch, baseX, baseY);
        }
      }

      // Update & draw bottom scatter splash particles
      if (animate) {
        ctx.font =
          "600 7px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace";
        for (let i = splashes.length - 1; i >= 0; i--) {
          const s = splashes[i];
          s.vy += 0.11 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= 0.032 * dt;

          if (s.y > height - 2) {
            s.y = height - 2;
            s.vy *= -0.35;
          }

          if (s.life <= 0) {
            splashes.splice(i, 1);
            continue;
          }

          ctx.globalAlpha = s.life * 0.65;
          ctx.fillStyle = s.accent ? accentColor : fgColor;
          ctx.fillText(s.char, s.x, s.y);
        }
      }

      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      if (disposed) return;
      if (!isInView || !isTabVisible || reducedMotion) {
        rafId = 0;
        return;
      }

      const dt = Math.min(2.2, Math.max(0.25, (now - lastTime) / 16.667));
      lastTime = now;
      drawFrame(dt, true);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || reducedMotion || !isInView || !isTabVisible) return;
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) startLoop();
      else stopLoop();
    };

    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleColorChange = () => {
      readTheme();
      if (reducedMotion) drawFrame(1, false);
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        stopLoop();
        pointerActive = false;
        splashes.length = 0;
        drawFrame(1, false);
      } else {
        startLoop();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      initColumns();
      if (reducedMotion) drawFrame(1, false);
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        if (isInView) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );

    initColumns();
    if (reducedMotion) {
      drawFrame(1, false);
    } else {
      startLoop();
    }

    resizeObserver.observe(parent);
    intersectionObserver.observe(parent);
    parent.addEventListener("pointermove", handlePointerMove);
    parent.addEventListener("pointerleave", handlePointerLeave);
    document.addEventListener("visibilitychange", handleVisibility);
    colorSchemeQuery.addEventListener("change", handleColorChange);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      parent.removeEventListener("pointermove", handlePointerMove);
      parent.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", handleVisibility);
      colorSchemeQuery.removeEventListener("change", handleColorChange);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full select-none"
    />
  );
}
