import { useEffect, useRef } from "react";

/* Sparse topographic isoline field driven by evolving 2D Perlin noise.
   Hidden in @media print and paused when tab is inactive or reduced-motion is set. */

const PERM = new Uint8Array(512);
(() => {
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  let seed = 42;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    const tmp = p[i];
    p[i] = p[j];
    p[j] = tmp;
  }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255];
})();

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function gradDot(ix: number, iy: number, dx: number, dy: number, t: number): number {
  const h = PERM[(PERM[ix & 255] + (iy & 255)) & 255];
  const dir = (h & 1) === 0 ? 1 : -1;
  const angle = (h / 255) * Math.PI * 2 + t * dir * 0.42;
  return Math.cos(angle) * dx + Math.sin(angle) * dy;
}

function perlin2D(x: number, y: number, t: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const u = fade(fx);
  const v = fade(fy);

  const n00 = gradDot(ix, iy, fx, fy, t);
  const n10 = gradDot(ix + 1, iy, fx - 1, fy, t);
  const n01 = gradDot(ix, iy + 1, fx, fy - 1, t);
  const n11 = gradDot(ix + 1, iy + 1, fx - 1, fy - 1, t);

  const nx0 = n00 + u * (n10 - n00);
  const nx1 = n01 + u * (n11 - n01);
  return nx0 + v * (nx1 - nx0);
}

// Marching-squares edge pairs for each 4-bit corner mask (TL, TR, BR, BL)
// Edges: 0 = top, 1 = right, 2 = bottom, 3 = left
const SEGMENTS: number[][][] = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [[3, 0], [2, 1]],
  [[0, 2]],
  [[3, 0]],
  [[3, 0]],
  [[0, 2]],
  [[0, 1], [3, 2]],
  [[0, 1]],
  [[3, 1]],
  [[2, 1]],
  [[3, 2]],
  [],
];

export function AmbientNoiseGrid() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let field = new Float32Array(0);

    const STEP = 28; // grid cell size in px (smooth yet lightweight)
    const SCALE = 0.0026; // large, sparse topographic contours
    const LEVELS = [-0.34, -0.17, 0.0, 0.17, 0.34];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / STEP) + 2;
      rows = Math.ceil(height / STEP) + 2;
      field = new Float32Array(cols * rows);
    };

    resize();
    window.addEventListener("resize", resize);

    const interp = (a: number, b: number, level: number) => {
      const denom = b - a;
      if (Math.abs(denom) < 1e-6) return 0.5;
      return Math.max(0, Math.min(1, (level - a) / denom));
    };

    const draw = (timeMs: number) => {
      const t = timeMs * 0.00022;
      ctx.clearRect(0, 0, width, height);

      // Sample scalar Perlin field
      for (let r = 0; r < rows; r++) {
        const y = r * STEP * SCALE;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          field[rowOffset + c] = perlin2D(c * STEP * SCALE, y, t);
        }
      }

      ctx.lineWidth = 1;
      ctx.lineCap = "round";

      for (let li = 0; li < LEVELS.length; li++) {
        const level = LEVELS[li];
        const isIndexContour = level === 0.0;
        ctx.strokeStyle = isIndexContour
          ? "rgba(184, 169, 232, 0.13)"
          : "rgba(218, 222, 235, 0.075)";

        ctx.beginPath();

        for (let r = 0; r < rows - 1; r++) {
          const r0 = r * cols;
          const r1 = (r + 1) * cols;
          const py = r * STEP;

          for (let c = 0; c < cols - 1; c++) {
            const tl = field[r0 + c];
            const tr = field[r0 + c + 1];
            const br = field[r1 + c + 1];
            const bl = field[r1 + c];

            const mask =
              (tl > level ? 8 : 0) |
              (tr > level ? 4 : 0) |
              (br > level ? 2 : 0) |
              (bl > level ? 1 : 0);

            const pairs = SEGMENTS[mask];
            if (pairs.length === 0) continue;

            const px = c * STEP;

            for (let p = 0; p < pairs.length; p++) {
              const [e1, e2] = pairs[p];
              let x1 = 0, y1 = 0, x2 = 0, y2 = 0;

              if (e1 === 0) { x1 = px + interp(tl, tr, level) * STEP; y1 = py; }
              else if (e1 === 1) { x1 = px + STEP; y1 = py + interp(tr, br, level) * STEP; }
              else if (e1 === 2) { x1 = px + interp(bl, br, level) * STEP; y1 = py + STEP; }
              else { x1 = px; y1 = py + interp(tl, bl, level) * STEP; }

              if (e2 === 0) { x2 = px + interp(tl, tr, level) * STEP; y2 = py; }
              else if (e2 === 1) { x2 = px + STEP; y2 = py + interp(tr, br, level) * STEP; }
              else if (e2 === 2) { x2 = px + interp(bl, br, level) * STEP; y2 = py + STEP; }
              else { x2 = px; y2 = py + interp(tl, bl, level) * STEP; }

              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
            }
          }
        }

        ctx.stroke();
      }

      if (!reducedMotion && !document.hidden) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="no-print pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}