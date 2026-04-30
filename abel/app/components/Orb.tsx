"use client";
import { useEffect, useRef } from "react";

// Brand palette from orbPalettes.ts: violet → pink → magenta → cyan
const BLOBS = [
  { color: [140, 51, 242] as const, alpha: 0.72, sx: 0.7, sy: 0.5, r: 0.72 },
  { color: [255, 140, 204] as const, alpha: 0.58, sx: 0.6, sy: 0.8, r: 0.68 },
  { color: [255, 64, 153] as const, alpha: 0.52, sx: 0.9, sy: 0.4, r: 0.65 },
  { color: [64, 153, 255] as const, alpha: 0.62, sx: 0.5, sy: 0.7, r: 0.70 },
];

export default function Orb({ size = 100 }: { size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2;

    let t = 0;

    function draw() {
      ctx.clearRect(0, 0, size, size);

      // Clip to circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Dark base
      const base = ctx.createRadialGradient(cx, cy * 0.8, 0, cx, cy, r);
      base.addColorStop(0, "rgba(70, 20, 140, 0.95)");
      base.addColorStop(1, "rgba(12, 8, 40, 0.98)");
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);

      // Animated color blobs (screen blend)
      ctx.globalCompositeOperation = "screen";
      for (const blob of BLOBS) {
        const bx = cx + Math.sin(t * blob.sx) * r * 0.28;
        const by = cy + Math.cos(t * blob.sy) * r * 0.22;
        const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r * blob.r);
        const [rv, g, b] = blob.color;
        grad.addColorStop(0, `rgba(${rv},${g},${b},${blob.alpha})`);
        grad.addColorStop(0.55, `rgba(${rv},${g},${b},${blob.alpha * 0.3})`);
        grad.addColorStop(1, `rgba(${rv},${g},${b},0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
      }

      // Iridescent rim — thin bright edge
      ctx.globalCompositeOperation = "screen";
      const rim = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      rim.addColorStop(0, "rgba(0,0,0,0)");
      rim.addColorStop(0.6, `rgba(180,120,255,0.18)`);
      rim.addColorStop(0.85, `rgba(${Math.round(100 + 80 * Math.sin(t * 0.4))},${Math.round(120 + 60 * Math.cos(t * 0.3))},255,0.38)`);
      rim.addColorStop(1, "rgba(255,255,255,0.08)");
      ctx.fillStyle = rim;
      ctx.fillRect(0, 0, size, size);

      // Specular hot spot
      ctx.globalCompositeOperation = "screen";
      const sx = cx - r * 0.18;
      const sy = cy - r * 0.22;
      const spec = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 0.38);
      spec.addColorStop(0, "rgba(255,255,255,0.62)");
      spec.addColorStop(0.3, "rgba(255,255,255,0.18)");
      spec.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = spec;
      ctx.fillRect(0, 0, size, size);

      // Soft sheen sweep
      ctx.globalCompositeOperation = "screen";
      const sheenX = cx + Math.cos(t * 0.08) * r * 0.5;
      const sheenY = cy + Math.sin(t * 0.08) * r * 0.5;
      const sheen = ctx.createRadialGradient(sheenX, sheenY, 0, sheenX, sheenY, r * 0.55);
      sheen.addColorStop(0, "rgba(200,180,255,0.12)");
      sheen.addColorStop(1, "rgba(200,180,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();
      ctx.globalCompositeOperation = "source-over";

      t += 0.008;
      rafRef.current = requestAnimationFrame(draw);
    }

    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [size]);

  const haloSize = size * 1.8;
  const haloOffset = -(haloSize - size) / 2;

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      {/* Outer halo */}
      <div
        style={{
          position: "absolute",
          width: haloSize,
          height: haloSize,
          top: haloOffset,
          left: haloOffset,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(140,51,242,0.22) 0%, rgba(64,153,255,0.1) 40%, transparent 68%)",
          filter: `blur(${size * 0.18}px)`,
          animation: "orb-breathe 6s ease-in-out infinite",
          pointerEvents: "none",
        }}
      />
      <canvas
        ref={canvasRef}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          display: "block",
          animation: "orb-breathe 6s ease-in-out infinite",
        }}
      />
    </div>
  );
}
