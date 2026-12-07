"use client";

import { useEffect, useRef, useState } from "react";
import { LOGO_PATHS } from "@/data/logoPaths";

const DRAW_MS = 6500;
const RAMP = " .:-=+*#%@";
const GLY = "01{}<>/\\|+*#%&@$=~^:;";

interface StrokeItem {
  p: SVGPathElement;
  L: number;
  t0: number;
  dur: number;
}

export default function Preloader() {
  const [removed, setRemoved] = useState(false);
  const plRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<SVGCircleElement>(null);
  const promptRef = useRef<HTMLButtonElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const pl = plRef.current;
    const stage = stageRef.current;
    const logo = logoRef.current;
    const svg = svgRef.current;
    const tip = tipRef.current;
    const prompt = promptRef.current;
    const fx = fxRef.current;
    if (!pl || !stage || !logo || !svg || !tip || !prompt || !fx) return;

    const root = document.documentElement;
    root.classList.add("pl-lock");

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let ready = false;
    let entered = false;
    let disposed = false;
    let drawRaf = 0;
    let readyTimer = 0;
    let revealTimer = 0;

    // Build stroke timings
    const items: StrokeItem[] = [];
    let total = 0;
    const paths = svg.querySelectorAll<SVGPathElement>("path.pl-line");
    paths.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = `${L} ${L + 2}`;
      p.style.strokeDashoffset = `${L + 2}`;
      items.push({ p, L, t0: 0, dur: 0 });
      total += L;
    });

    const base = Math.min(18, (DRAW_MS * 0.4) / (items.length || 1));
    const c = (DRAW_MS - base * items.length) / (total || 1);
    let tAcc = 0;
    items.forEach((it) => {
      it.t0 = tAcc;
      it.dur = base + it.L * c;
      tAcc += it.dur;
    });

    function finishDraw() {
      if (disposed || !pl) return;
      items.forEach((it) => {
        it.p.style.strokeDashoffset = "0";
      });
      pl.classList.remove("pl-drawing");
      pl.classList.add("pl-done");
      readyTimer = window.setTimeout(() => {
        if (disposed || !pl) return;
        pl.classList.add("pl-ready");
        ready = true;
      }, reduce ? 0 : 700);
    }

    function startDraw() {
      if (disposed || !pl) return;
      if (reduce) {
        finishDraw();
        return;
      }
      pl.classList.add("pl-drawing");
      let t0: number | null = null;
      let i = 0;
      const frame = (ts: number) => {
        if (disposed) return;
        if (t0 === null) t0 = ts;
        const el = ts - t0;
        while (i < items.length && el >= items[i].t0 + items[i].dur) {
          items[i].p.style.strokeDashoffset = "0";
          i++;
        }
        if (i < items.length) {
          const it = items[i];
          const f = Math.max(0, (el - it.t0) / it.dur);
          it.p.style.strokeDashoffset = `${it.L + 2 - it.L * f - 2 * f}`;
          const pt = it.p.getPointAtLength(it.L * Math.min(f, 1));
          tip?.setAttribute("cx", `${pt.x}`);
          tip?.setAttribute("cy", `${pt.y}`);
          drawRaf = requestAnimationFrame(frame);
        } else {
          finishDraw();
        }
      };
      drawRaf = requestAnimationFrame(frame);
    }

    if (logo.complete) {
      startDraw();
    } else {
      logo.addEventListener("load", startDraw, { once: true });
    }

    function burst(done: () => void) {
      if (!fx || !logo) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = window.innerWidth;
      const H = window.innerHeight;
      fx.width = W * dpr;
      fx.height = H * dpr;
      const g = fx.getContext("2d");
      if (!g) {
        done();
        return;
      }
      g.scale(dpr, dpr);

      const r = logo.getBoundingClientRect();
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.round(r.width));
      off.height = Math.max(1, Math.round(r.height));
      const o = off.getContext("2d", { willReadFrequently: true });
      if (!o) {
        done();
        return;
      }
      o.drawImage(logo, 0, 0, off.width, off.height);
      const px = o.getImageData(0, 0, off.width, off.height).data;
      const cell = Math.max(5, Math.round(r.width / 64));
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const diag = Math.hypot(W, H) / 2;

      const P: {
        x: number;
        y: number;
        ch: string;
        col: [number, number, number];
        dx: number;
        dy: number;
        far: number;
        delay: number;
        life: number;
        flick: number;
      }[] = [];

      for (let y = 0; y < off.height - cell + 1; y += cell) {
        for (let x = 0; x < off.width - cell + 1; x += cell) {
          let a = 0;
          let R = 0;
          let G = 0;
          let B = 0;
          let n = 0;
          for (let yy = 0; yy < cell; yy += 2) {
            for (let xx = 0; xx < cell; xx += 2) {
              const k = ((y + yy) * off.width + x + xx) * 4;
              a += px[k + 3];
              R += px[k];
              G += px[k + 1];
              B += px[k + 2];
              n++;
            }
          }
          a /= n * 255;
          if (a < 0.28) continue;
          R = (R / n) | 0;
          G = (G / n) | 0;
          B = (B / n) | 0;
          const lum = (0.3 * R + 0.59 * G + 0.11 * B) / 255;
          const x0 = r.left + x + cell / 2;
          const y0 = r.top + y + cell / 2;
          const ang =
            Math.atan2(y0 - cy, x0 - cx) + (Math.random() - 0.5) * 0.9;
          const dist = Math.hypot(x0 - cx, y0 - cy);
          P.push({
            x: x0,
            y: y0,
            ch: RAMP[
              Math.max(2, Math.min(9, Math.round(lum * 9 * (0.7 + a * 0.5))))
            ],
            col: [R, G, B],
            dx: Math.cos(ang),
            dy: Math.sin(ang),
            far: diag * (0.55 + Math.random() * 1.0),
            delay: (dist / (r.width * 0.7)) * 260 + Math.random() * 90,
            life: 1100 + Math.random() * 700,
            flick: Math.random() * 80,
          });
        }
      }

      const ASM = 320;
      const T0 = performance.now();
      g.textAlign = "center";
      g.textBaseline = "middle";
      logo.style.transition = "opacity .3s ease";
      logo.style.opacity = "0";

      const frame = (ts: number) => {
        if (disposed || !g) return;
        const el = ts - T0;
        g.clearRect(0, 0, W, H);
        let alive = 0;
        g.font = `bold ${cell * 1.25}px ui-monospace,Menlo,Consolas,monospace`;

        for (let i = 0; i < P.length; i++) {
          const p = P[i];
          const e = el - ASM - p.delay;
          let ch = p.ch;
          let x = p.x;
          let y = p.y;
          let al = Math.min(1, (el / ASM) * 1.6);

          if (e > 0) {
            const u = Math.min(1, e / p.life);
            const ez = 1 - Math.pow(1 - u, 3);
            x += p.dx * p.far * ez;
            y += p.dy * p.far * ez + ez * ez * 30;
            al = Math.pow(1 - u, 1.4);
            if ((((e + p.flick) / 70) | 0) % 2 === 0 && u < 0.85) {
              ch = GLY[(Math.random() * GLY.length) | 0];
            }
            if (u < 1) alive++;
            else continue;
          } else {
            alive++;
          }

          if (al <= 0.01) continue;
          g.fillStyle = `rgba(${p.col[0]},${p.col[1]},${p.col[2]},${al})`;
          g.fillText(ch, x, y);
        }

        if (alive > 0 && el < 4000) {
          requestAnimationFrame(frame);
        } else {
          g.clearRect(0, 0, W, H);
          done();
        }
      };

      requestAnimationFrame(frame);
    }

    function enter() {
      if (!ready || entered || !pl) return;
      entered = true;
      pl.classList.add("pl-go");
      root.classList.add("pl-reveal-dom");

      const fin = () => {
        root.classList.remove("pl-lock", "pl-reveal-dom");
        window.dispatchEvent(new CustomEvent("preloader:done"));
        setRemoved(true);
      };

      if (reduce) {
        pl.classList.add("pl-reveal");
        window.setTimeout(fin, 450);
        return;
      }

      burst(fin);
      revealTimer = window.setTimeout(() => {
        pl.classList.add("pl-reveal");
      }, 650);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        enter();
      }
    };

    stage.addEventListener("click", enter);
    prompt.addEventListener("click", enter);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      disposed = true;
      cancelAnimationFrame(drawRaf);
      window.clearTimeout(readyTimer);
      window.clearTimeout(revealTimer);
      stage.removeEventListener("click", enter);
      prompt.removeEventListener("click", enter);
      document.removeEventListener("keydown", onKeyDown);
      root.classList.remove("pl-lock", "pl-reveal-dom");
    };
  }, []);

  if (removed) return null;

  return (
    <div id="pl" ref={plRef} role="dialog" aria-label="Welcome">
      <div className="pl-bg" />
      <div className="pl-stage" id="plStage" ref={stageRef}>
        <img
          id="plLogo"
          ref={logoRef}
          alt="Logo"
          draggable={false}
          src="/logo.png"
        />
        <svg id="plSvg" ref={svgRef} viewBox="0 0 564 564" aria-hidden="true">
          {LOGO_PATHS.map((d, i) => (
            <path key={i} className="pl-line" d={d} />
          ))}
          <circle
            className="pl-tip"
            id="plTip"
            ref={tipRef}
            r="2.2"
            cx="0"
            cy="0"
          />
        </svg>
      </div>
      <button className="pl-prompt" id="plPrompt" ref={promptRef} type="button">
        Click to Enter
      </button>
      <canvas id="plFx" ref={fxRef} />
    </div>
  );
}
