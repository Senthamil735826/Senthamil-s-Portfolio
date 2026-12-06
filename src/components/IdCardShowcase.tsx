"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";

const REST_ROPE_LEN = 164;

export default function IdCardShowcase() {
  const areaRef = useRef<HTMLDivElement>(null);
  const cardWrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const ropeMainRef = useRef<SVGPathElement>(null);
  const ropeEdgeRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const area = areaRef.current;
    const cardWrap = cardWrapRef.current;
    const card = cardRef.current;
    const sheen = sheenRef.current;
    const ropeMain = ropeMainRef.current;
    const ropeEdge = ropeEdgeRef.current;
    if (!area || !cardWrap || !card) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let rafId = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;

    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let targetX = 0;
    let targetY = 0;

    let rotX = 0;
    let rotY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let swingZ = 0;
    let lastTime = performance.now();

    const updateRope = (
      curX: number,
      curY: number,
      curVx: number,
      curVy: number,
      swingDeg: number
    ) => {
      if (!ropeMain || !ropeEdge) return;
      const w = area.clientWidth || 400;
      const ax = w / 2;
      const ay = 0;
      const ex = ax + curX;
      const ey = Math.max(24, REST_ROPE_LEN + curY);

      // Flexible cubic Bézier: top exits straight down from border, bottom enters at card's swing angle
      const swingRad = (swingDeg * Math.PI) / 180;
      const dist = Math.hypot(curX, curY);
      const bend = Math.min(84, Math.max(40, ey * 0.5));

      const c1x = ax + curX * 0.1 - curVx * 2.2;
      const c1y = Math.max(
        24,
        ey * 0.44 - curVy * 0.6 + Math.max(0, 16 - dist * 0.05)
      );

      const c2x = ex - Math.sin(swingRad) * bend - curVx * 1.1;
      const c2y = ey - Math.cos(swingRad) * bend;

      const d = `M ${ax.toFixed(1)} ${ay} C ${c1x.toFixed(1)} ${c1y.toFixed(
        1
      )}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${ex.toFixed(1)} ${ey.toFixed(
        1
      )}`;
      ropeMain.setAttribute("d", d);
      ropeEdge.setAttribute("d", d);
    };

    updateRope(0, 0, 0, 0, 0);

    if (motionQuery.matches) return;

    const tick = (now: number) => {
      const dt = Math.min(2.2, Math.max(0.25, (now - lastTime) / 16.667));
      lastTime = now;

      const spring = isDragging ? 0.22 : 0.058;
      const damping = Math.pow(isDragging ? 0.72 : 0.88, dt);

      vx = (vx + (targetX - x) * spring * dt) * damping;
      vy = (vy + (targetY - y) * spring * dt) * damping;
      x += vx * dt;
      y += vy * dt;

      const rotLerp = 1 - Math.pow(1 - 0.11, dt);
      rotX += (targetRotX - rotX) * rotLerp;
      rotY += (targetRotY - rotY) * rotLerp;

      const targetSwingZ = Math.max(-28, Math.min(28, x * 0.15 + vx * 0.5));
      swingZ += (targetSwingZ - swingZ) * (1 - Math.pow(1 - 0.18, dt));

      cardWrap.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
        2
      )}px, 0px) rotateZ(${swingZ.toFixed(2)}deg)`;

      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(
        2
      )}deg) rotateY(${rotY.toFixed(2)}deg)`;

      if (sheen) {
        const sx = 50 + rotY * 2.2;
        const sy = 35 - rotX * 2.2;
        sheen.style.background = `radial-gradient(circle at ${sx.toFixed(
          1
        )}% ${sy.toFixed(
          1
        )}%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.03) 44%, transparent 72%)`;
      }

      updateRope(x, y, vx, vy, swingZ);
      rafId = requestAnimationFrame(tick);
    };

    const handleAreaPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        targetX = Math.max(-190, Math.min(190, dx));
        targetY = Math.max(-75, Math.min(170, dy));
        targetRotY = Math.max(-28, Math.min(28, dx * 0.16));
        targetRotX = Math.max(-22, Math.min(22, -dy * 0.13));
        return;
      }

      const rect = area.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      targetX = nx * 28;
      targetY = ny * 14;
      targetRotY = nx * 16;
      targetRotX = -ny * 12;
    };

    const handleAreaPointerLeave = () => {
      if (isDragging) return;
      targetX = 0;
      targetY = 0;
      targetRotX = 0;
      targetRotY = 0;
    };

    const handleCardPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX - x;
      dragStartY = e.clientY - y;
      card.setPointerCapture(e.pointerId);
      card.style.cursor = "grabbing";
    };

    const handleCardPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        card.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if capture already released
      }
      card.style.cursor = "grab";
      targetX = 0;
      targetY = 0;
      targetRotX = 0;
      targetRotY = 0;
    };

    const resizeObserver = new ResizeObserver(() => {
      updateRope(x, y, vx, vy, 0);
    });
    resizeObserver.observe(area);

    rafId = requestAnimationFrame(tick);
    area.addEventListener("pointermove", handleAreaPointerMove);
    area.addEventListener("pointerleave", handleAreaPointerLeave);
    card.addEventListener("pointerdown", handleCardPointerDown);
    card.addEventListener("pointerup", handleCardPointerUp);
    card.addEventListener("pointercancel", handleCardPointerUp);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      area.removeEventListener("pointermove", handleAreaPointerMove);
      area.removeEventListener("pointerleave", handleAreaPointerLeave);
      card.removeEventListener("pointerdown", handleCardPointerDown);
      card.removeEventListener("pointerup", handleCardPointerUp);
      card.removeEventListener("pointercancel", handleCardPointerUp);
    };
  }, []);

  return (
    <div
      ref={areaRef}
      aria-label="Interactive identity badge playground"
      className="relative flex min-h-[640px] w-full items-start justify-center overflow-visible sm:min-h-[700px]"
    >
      {/* Flexible SVG Lanyard Rope anchored directly to top line (y=0) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id="lanyard-metal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1B1D22" />
            <stop offset="50%" stopColor="#3B3F4A" />
            <stop offset="100%" stopColor="#17181C" />
          </linearGradient>
        </defs>
        <path
          ref={ropeMainRef}
          fill="none"
          stroke="url(#lanyard-metal)"
          strokeWidth="20"
          strokeLinecap="butt"
        />
        <path
          ref={ropeEdgeRef}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="2"
        />
      </svg>

      {/* Moving Clasp + Card Rig */}
      <div
        ref={cardWrapRef}
        className="relative z-10 flex flex-col items-center will-change-transform"
        style={{
          marginTop: `${REST_ROPE_LEN}px`,
          transformOrigin: "50% 0%",
        }}
      >
        {/* Metallic Clasp */}
        <div className="relative z-10 -mt-2 flex h-7 w-8 items-center justify-center rounded-sm border border-white/25 bg-gradient-to-b from-zinc-200 via-zinc-400 to-zinc-700 shadow-sm">
          <div className="h-1.5 w-4 rounded-full bg-[#111215]" />
        </div>

        {/* Black Metallic ID Card */}
        <div
          ref={cardRef}
          role="img"
          aria-label="Interactive black metallic ID card for Senthamil Selvan J. Move cursor or drag to pull and swing."
          className="relative -mt-2 w-[280px] cursor-grab touch-none select-none overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[#24262D] via-[#101114] to-[#1B1C22] p-5 text-zinc-100 shadow-[0_28px_70px_rgba(0,0,0,0.5)] will-change-transform sm:w-[304px] sm:p-6"
        >
          {/* Metallic Specular Sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl"
          />

          <div className="relative z-10">
            <div className="mx-auto mb-3.5 h-2 w-11 rounded-full border border-white/20 bg-black/50" />

            <div className="flex items-center justify-between text-[9.5px] font-medium uppercase tracking-[0.16em] text-zinc-400">
              <span>ID &middot; 2026-DEV</span>
              <span>CHN &middot; IN</span>
            </div>

            {/* Portrait Photo */}
            <div className="my-4 aspect-[4/3.6] w-full overflow-hidden rounded-lg border border-white/10 bg-gradient-to-b from-[#2E3138] to-[#17191E]">
              <img
                src="/senthamil.jpg"
                alt="Senthamil Selvan J"
                draggable={false}
                className="h-full w-full object-cover object-top"
              />
            </div>

            {/* Name & Role */}
            <div className="space-y-1.5">
              <p className="font-display text-3xl leading-[0.9] tracking-[0.03em] text-white sm:text-4xl">
                SENTHAMIL SELVAN J
              </p>
              <div className="flex items-center justify-between gap-2 pt-0.5 text-[10.5px] tracking-[0.06em] text-zinc-400">
                <span className="font-medium text-zinc-200">
                  {site.resume.headline}
                </span>
                <span className="uppercase tracking-[0.12em]">
                  AI &middot; Full-Stack
                </span>
              </div>
            </div>

            {/* Divider & Barcode Footer */}
            <div className="mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-3.5">
              <div
                aria-hidden="true"
                className="flex h-6 items-stretch gap-[2px] opacity-80"
              >
                {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1].map(
                  (w, i) => (
                    <span
                      key={i}
                      className="bg-zinc-200"
                      style={{ width: `${w}px` }}
                    />
                  )
                )}
              </div>
              <div className="text-right text-[8.5px] uppercase leading-tight tracking-[0.14em] text-zinc-400">
                <p>Clearance</p>
                <p className="text-zinc-200">Pixel-Level</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
