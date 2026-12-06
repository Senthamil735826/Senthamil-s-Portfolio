"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface ParticleTextProps {
  text: string;
  className?: string;
  children?: ReactNode;
}

interface AmbientDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

const OPACITY_LEVELS = [0.22, 0.4, 0.58, 0.78, 1.0] as const;

export default function ParticleText({
  text,
  className = "",
  children,
}: ParticleTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fontProbeRef = useRef<HTMLSpanElement>(null);
  const [textWidth, setTextWidth] = useState<number | null>(null);
  const [bottomOverlap, setBottomOverlap] = useState<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const probe = fontProbeRef.current;
    if (!container || !canvas || !probe) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Logical CSS dimensions of the canvas
    let width = 0;
    let height = 0;
    let dpr = 1;
    let gap = 2;
    let radius = 120;
    let fgColor = "#111111";

    // Cached offscreen image of the crisp static text for idle frames
    let cachedCanvas: HTMLCanvasElement | null = null;

    // Typed arrays for particle state
    let count = 0;
    let hx = new Float32Array(0);
    let hy = new Float32Array(0);
    let px = new Float32Array(0);
    let py = new Float32Array(0);
    let vx = new Float32Array(0);
    let vy = new Float32Array(0);
    let weight = new Float32Array(0);
    let settled = true;

    // Reusable bucket arrays for batched drawing (5 opacity levels)
    let buckets: Int32Array[] = OPACITY_LEVELS.map(() => new Int32Array(0));
    const bucketCounts = new Int32Array(OPACITY_LEVELS.length);

    // Subtle ambient floating dots
    let dots: AmbientDot[] = [];

    // Pointer state
    let pointerActive = false;
    let pointerIsTouch = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let ringAngle = 0;

    const readFgColor = () => {
      const computed = getComputedStyle(container).color;
      fgColor = computed || "#111111";
    };

    const initAmbientDots = (w: number, h: number) => {
      const dotCount = w < 600 ? 7 : 12;
      dots = Array.from({ length: dotCount }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.24,
        vy: (Math.random() - 0.5) * 0.18,
        r: 1 + Math.random() * 1.4,
        alpha: 0.18 + Math.random() * 0.28,
      }));
    };

    const buildParticles = () => {
      if (disposed) return;

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0) return;

      readFgColor();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.floor(rect.width);

      // Compute font family from the hidden probe styled with Tailwind `font-display`
      const fontFamily =
        getComputedStyle(probe).fontFamily || '"Bebas Neue", sans-serif';

      // Size font so text spans ~96% of container width
      const targetWidth = width * 0.96;
      const offscreen = document.createElement("canvas");
      const octx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!octx) return;

      let fontSize = Math.max(36, Math.floor(width * 0.22));
      octx.font = `400 ${fontSize}px ${fontFamily}`;
      let measured = octx.measureText(text).width;
      if (measured > 0) {
        fontSize = Math.floor(fontSize * (targetWidth / measured));
      }

      // Vertical padding above and below text for dust dispersion
      const padY = Math.round(Math.min(72, Math.max(32, fontSize * 0.42)));
      octx.font = `400 ${fontSize}px ${fontFamily}`;
      const metrics = octx.measureText(text);
      const ascent =
        metrics.actualBoundingBoxAscent || fontSize * 0.78;
      const descent =
        metrics.actualBoundingBoxDescent || fontSize * 0.08;
      const textHeight = Math.ceil(ascent + descent);
      const renderedWidth = Math.min(width, Math.ceil(metrics.width));

      setTextWidth(renderedWidth);
      setBottomOverlap(Math.round(padY * 0.65));

      height = textHeight + padY * 2;
      radius = Math.max(90, Math.min(150, width * 0.13));

      // Resize display canvas
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      // Draw crisp text at 1x CSS pixels on offscreen canvas for pixel sampling
      offscreen.width = width;
      offscreen.height = height;
      octx.clearRect(0, 0, width, height);
      octx.font = `400 ${fontSize}px ${fontFamily}`;
      octx.fillStyle = fgColor;
      octx.textAlign = "center";
      octx.textBaseline = "alphabetic";
      const baselineY = padY + ascent;
      octx.fillText(text, width / 2, baselineY);

      // Build cached DPR-scaled static image for idle frames & reduced motion
      const cache = document.createElement("canvas");
      cache.width = Math.floor(width * dpr);
      cache.height = Math.floor(height * dpr);
      const cctx = cache.getContext("2d");
      if (cctx) {
        cctx.scale(dpr, dpr);
        cctx.font = `400 ${fontSize}px ${fontFamily}`;
        cctx.fillStyle = fgColor;
        cctx.textAlign = "center";
        cctx.textBaseline = "alphabetic";
        cctx.fillText(text, width / 2, baselineY);
      }
      cachedCanvas = cache;

      // Sample pixels and choose grid gap to stay under particle budget
      const imgData = octx.getImageData(0, 0, width, height).data;
      const maxParticles = width < 600 ? 16000 : 45000;

      let chosenGap = width < 600 ? 2 : 2;
      let sampledCount = 0;

      // Determine optimal integer gap
      while (chosenGap <= 10) {
        let c = 0;
        for (let y = 0; y < height; y += chosenGap) {
          const rowOffset = y * width;
          for (let x = 0; x < width; x += chosenGap) {
            if (imgData[(rowOffset + x) * 4 + 3] > 128) {
              c++;
            }
          }
        }
        if (c <= maxParticles || chosenGap === 10) {
          sampledCount = c;
          break;
        }
        chosenGap++;
      }

      gap = chosenGap;
      count = sampledCount;

      hx = new Float32Array(count);
      hy = new Float32Array(count);
      px = new Float32Array(count);
      py = new Float32Array(count);
      vx = new Float32Array(count);
      vy = new Float32Array(count);
      weight = new Float32Array(count);

      buckets = OPACITY_LEVELS.map(() => new Int32Array(count));

      let idx = 0;
      for (let y = 0; y < height; y += gap) {
        const rowOffset = y * width;
        for (let x = 0; x < width; x += gap) {
          if (imgData[(rowOffset + x) * 4 + 3] > 128) {
            hx[idx] = x;
            hy[idx] = y;
            px[idx] = x;
            py[idx] = y;
            vx[idx] = 0;
            vy[idx] = 0;
            weight[idx] = 0.3 + Math.random() * 1.4;
            idx++;
          }
        }
      }

      settled = true;
      initAmbientDots(width, height);
    };

    const drawStaticFrame = () => {
      if (!cachedCanvas || width === 0 || height === 0) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(cachedCanvas, 0, 0);
    };

    const drawAmbientAndCursor = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = fgColor;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < -10) d.x = width + 10;
        if (d.x > width + 10) d.x = -10;
        if (d.y < -10) d.y = height + 10;
        if (d.y > height + 10) d.y = -10;

        // Soft halo
        ctx.globalAlpha = d.alpha * 0.22;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.globalAlpha = d.alpha;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pointerActive && !pointerIsTouch) {
        ringAngle += 0.02;
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = fgColor;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(
          pointerX,
          pointerY,
          14,
          ringAngle,
          ringAngle + Math.PI * 1.45
        );
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
    };

    const tick = () => {
      if (disposed) return;
      if (!isInView || !isTabVisible || reducedMotion) {
        rafId = 0;
        return;
      }

      const r2 = radius * radius;
      const spring = 0.085;
      const damping = 0.82;
      const pushStrength = 15;
      let anyMoving = false;

      if (!settled || pointerActive) {
        bucketCounts.fill(0);

        for (let i = 0; i < count; i++) {
          let x = px[i];
          let y = py[i];
          let vxi = vx[i];
          let vyi = vy[i];
          const homeX = hx[i];
          const homeY = hy[i];

          if (pointerActive) {
            const dx = x - pointerX;
            const dy = y - pointerY;
            const distSq = dx * dx + dy * dy;

            if (distSq < r2 && distSq > 0.001) {
              const dist = Math.sqrt(distSq);
              const norm = 1 - dist / radius;
              const falloff = norm * norm * weight[i];
              const invDist = 1 / dist;
              const noiseX = (Math.random() - 0.5) * 0.9;
              const noiseY = (Math.random() - 0.5) * 0.9;

              vxi += (dx * invDist + noiseX) * falloff * pushStrength;
              vyi += (dy * invDist + noiseY) * falloff * pushStrength;
            }
          }

          // Spring back home
          const hdx = homeX - x;
          const hdy = homeY - y;
          vxi = (vxi + hdx * spring) * damping;
          vyi = (vyi + hdy * spring) * damping;

          x += vxi;
          y += vyi;

          // Snap cleanly when close to home and slow
          const dispSq = (x - homeX) * (x - homeX) + (y - homeY) * (y - homeY);
          const speedSq = vxi * vxi + vyi * vyi;

          if (dispSq < 0.06 && speedSq < 0.06 && !pointerActive) {
            x = homeX;
            y = homeY;
            vxi = 0;
            vyi = 0;
          } else if (dispSq >= 0.06 || speedSq >= 0.06) {
            anyMoving = true;
          }

          px[i] = x;
          py[i] = y;
          vx[i] = vxi;
          vy[i] = vyi;

          // Map displacement to one of 5 opacity buckets (farther -> lower opacity)
          const disp = Math.sqrt(dispSq);
          let level = 4;
          if (disp > 75) level = 0;
          else if (disp > 45) level = 1;
          else if (disp > 22) level = 2;
          else if (disp > 6) level = 3;

          const bCount = bucketCounts[level];
          buckets[level][bCount] = i;
          bucketCounts[level] = bCount + 1;
        }

        settled = !anyMoving && !pointerActive;
      }

      // Render frame
      if (settled && cachedCanvas) {
        drawStaticFrame();
      } else {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = fgColor;

        const size = Math.max(1.25, gap * 0.88);
        for (let level = 0; level < OPACITY_LEVELS.length; level++) {
          const bCount = bucketCounts[level];
          if (bCount === 0) continue;

          const bucket = buckets[level];
          ctx.globalAlpha = OPACITY_LEVELS[level];
          ctx.beginPath();
          for (let j = 0; j < bCount; j++) {
            const idx = bucket[j];
            ctx.rect(px[idx], py[idx], size, size);
          }
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      drawAmbientAndCursor();

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (disposed || reducedMotion || !isInView || !isTabVisible) return;
      if (rafId === 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const updatePointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      pointerIsTouch = e.pointerType === "touch";
      pointerActive = true;
      settled = false;
    };

    const clearPointer = () => {
      pointerActive = false;
      pointerIsTouch = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      updatePointer(e);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.buttons === 0) return;
      updatePointer(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        clearPointer();
      }
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const colorSchemeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleColorSchemeChange = () => {
      buildParticles();
      if (reducedMotion) {
        drawStaticFrame();
      }
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleMotionChange = () => {
      reducedMotion = motionQuery.matches;
      if (reducedMotion) {
        stopLoop();
        clearPointer();
        canvas.removeEventListener("pointerdown", handlePointerDown);
        canvas.removeEventListener("pointermove", handlePointerMove);
        canvas.removeEventListener("pointerup", handlePointerUp);
        canvas.removeEventListener("pointercancel", clearPointer);
        canvas.removeEventListener("pointerleave", clearPointer);
        drawStaticFrame();
      } else {
        canvas.addEventListener("pointerdown", handlePointerDown);
        canvas.addEventListener("pointermove", handlePointerMove);
        canvas.addEventListener("pointerup", handlePointerUp);
        canvas.addEventListener("pointercancel", clearPointer);
        canvas.addEventListener("pointerleave", clearPointer);
        startLoop();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      buildParticles();
      if (reducedMotion) {
        drawStaticFrame();
      }
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInView = entry ? entry.isIntersecting : true;
        if (isInView) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );

    const setup = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // Ignore font readiness errors and proceed with fallback
      }
      if (disposed) return;

      buildParticles();

      if (reducedMotion) {
        drawStaticFrame();
      } else {
        canvas.addEventListener("pointerdown", handlePointerDown);
        canvas.addEventListener("pointermove", handlePointerMove);
        canvas.addEventListener("pointerup", handlePointerUp);
        canvas.addEventListener("pointercancel", clearPointer);
        canvas.addEventListener("pointerleave", clearPointer);
        startLoop();
      }

      resizeObserver.observe(container);
      intersectionObserver.observe(canvas);
      document.addEventListener("visibilitychange", handleVisibilityChange);
      colorSchemeQuery.addEventListener("change", handleColorSchemeChange);
      motionQuery.addEventListener("change", handleMotionChange);
    };

    setup();

    return () => {
      disposed = true;
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      colorSchemeQuery.removeEventListener("change", handleColorSchemeChange);
      motionQuery.removeEventListener("change", handleMotionChange);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", clearPointer);
      canvas.removeEventListener("pointerleave", clearPointer);
    };
  }, [text]);

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <h1 className="sr-only">{text}</h1>
      <span
        ref={fontProbeRef}
        aria-hidden="true"
        className="font-display pointer-events-none invisible absolute -z-10 select-none text-[16px]"
      >
        {text}
      </span>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="block w-full touch-pan-y select-none"
      />

      {children ? (
        <div
          className="relative z-10 mx-auto"
          style={{
            width: textWidth ? `${textWidth}px` : "96%",
            marginTop: bottomOverlap ? `-${bottomOverlap}px` : undefined,
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
