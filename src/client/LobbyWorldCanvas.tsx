import React, { useEffect, useRef } from 'react';

/**
 * Serious high-tech Motherboard PCB & Silicon Mainframe backdrop for the OVERCLOCK Command Lobby.
 * Matches the authentic hardware aesthetic of the CPU, MOBO, and SSD games:
 * obsidian silicon substrate, 45° PCB bus traces, gold solder vias, SMD pin arrays,
 * gliding data pulses, and a subtle diagnostic scanline—no bouncing/cartoony shapes.
 */
export function LobbyWorldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;

    // Deterministic multi-segment 45-degree PCB bus routes radiating from center mainframe
    interface PcbRoute {
      points: Array<[number, number]>; // normalized 0..1 coordinates
      color: string;
      speed: number;
      phase: number;
      width: number;
    }

    const routes: PcbRoute[] = [
      // Left bus highways
      { points: [[0.5, 0.42], [0.36, 0.42], [0.28, 0.30], [0.10, 0.30], [0.02, 0.22]], color: '#00F0FF', speed: 0.22, phase: 0.0, width: 1.4 },
      { points: [[0.5, 0.46], [0.34, 0.46], [0.25, 0.34], [0.08, 0.34], [0.0, 0.34]], color: '#00F0FF', speed: 0.18, phase: 0.35, width: 1.1 },
      { points: [[0.5, 0.50], [0.26, 0.50], [0.18, 0.58], [0.04, 0.58]], color: '#FFB800', speed: 0.15, phase: 0.62, width: 1.2 },
      { points: [[0.5, 0.56], [0.35, 0.56], [0.26, 0.68], [0.12, 0.68], [0.03, 0.78]], color: '#00FF88', speed: 0.20, phase: 0.18, width: 1.3 },
      { points: [[0.5, 0.60], [0.38, 0.60], [0.30, 0.76], [0.16, 0.76], [0.08, 0.88]], color: '#00F0FF', speed: 0.17, phase: 0.78, width: 1.0 },
      // Right bus highways
      { points: [[0.5, 0.42], [0.64, 0.42], [0.72, 0.30], [0.90, 0.30], [0.98, 0.22]], color: '#00F0FF', speed: 0.21, phase: 0.12, width: 1.4 },
      { points: [[0.5, 0.46], [0.66, 0.46], [0.75, 0.34], [0.92, 0.34], [1.0, 0.34]], color: '#00F0FF', speed: 0.16, phase: 0.48, width: 1.1 },
      { points: [[0.5, 0.50], [0.74, 0.50], [0.82, 0.58], [0.96, 0.58]], color: '#FFB800', speed: 0.19, phase: 0.85, width: 1.2 },
      { points: [[0.5, 0.56], [0.65, 0.56], [0.74, 0.68], [0.88, 0.68], [0.97, 0.78]], color: '#00FF88', speed: 0.23, phase: 0.29, width: 1.3 },
      { points: [[0.5, 0.60], [0.62, 0.60], [0.70, 0.76], [0.84, 0.76], [0.92, 0.88]], color: '#FF3B5C', speed: 0.14, phase: 0.55, width: 1.1 },
      // Top & bottom vertical bus channels
      { points: [[0.44, 0.5], [0.44, 0.20], [0.38, 0.12], [0.38, 0.0]], color: '#00F0FF', speed: 0.19, phase: 0.22, width: 1.1 },
      { points: [[0.56, 0.5], [0.56, 0.20], [0.62, 0.12], [0.62, 0.0]], color: '#FFB800', speed: 0.17, phase: 0.67, width: 1.1 },
      { points: [[0.44, 0.5], [0.44, 0.82], [0.38, 0.90], [0.38, 1.0]], color: '#00FF88', speed: 0.20, phase: 0.41, width: 1.1 },
      { points: [[0.56, 0.5], [0.56, 0.82], [0.62, 0.90], [0.62, 1.0]], color: '#00F0FF', speed: 0.16, phase: 0.91, width: 1.1 },
    ];

    // Peripheral PCB IC chip footprints & gold pin headers (strictly geometric hardware layout)
    const chips = [
      { rx: 0.09, ry: 0.20, rw: 44, rh: 28, pins: 6 },
      { rx: 0.91, ry: 0.20, rw: 44, rh: 28, pins: 6 },
      { rx: 0.08, ry: 0.76, rw: 52, rh: 32, pins: 7 },
      { rx: 0.92, ry: 0.76, rw: 52, rh: 32, pins: 7 },
    ];

    const render = (now: number) => {
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(320, window.innerHeight);
      const maxDpr =
        typeof navigator !== 'undefined' &&
        navigator.hardwareConcurrency &&
        navigator.hardwareConcurrency <= 4
          ? 1.5
          : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const t = now * 0.001;
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep Obsidian Silicon Substrate (matches isoRenderer.ts CPU/MOBO/SSD backdrop)
      ctx.fillStyle = '#07090F';
      ctx.fillRect(0, 0, w, h);

      const bgGrad = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.68
      );
      bgGrad.addColorStop(0, '#101B2E');
      bgGrad.addColorStop(0.55, '#090D16');
      bgGrad.addColorStop(1, '#05070C');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Subtle Isometric / Architectural PCB Engineering Grid
      const gridStep = 40;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.045)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Subtle diagonal 2.5D isometric substrate etching
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.03)';
      ctx.beginPath();
      const isoStep = 96;
      for (let x = -h; x < w + h; x += isoStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x + h * 1.15, h);
        ctx.moveTo(x + h * 1.15, 0);
        ctx.lineTo(x, h);
      }
      ctx.stroke();

      // 3. Peripheral Surface-Mount IC Footprints & Gold Contact Pins
      if (w >= 720) {
        for (const chip of chips) {
          const cx = w * chip.rx;
          const cy = h * chip.ry;
          const x0 = cx - chip.rw / 2;
          const y0 = cy - chip.rh / 2;

          ctx.fillStyle = 'rgba(10, 16, 28, 0.85)';
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
          ctx.lineWidth = 1;
          ctx.fillRect(x0, y0, chip.rw, chip.rh);
          ctx.strokeRect(x0, y0, chip.rw, chip.rh);

          // Inner silicon die mark
          ctx.strokeStyle = 'rgba(255, 184, 0, 0.22)';
          ctx.strokeRect(x0 + 6, y0 + 5, chip.rw - 12, chip.rh - 10);

          // Gold pins top & bottom
          ctx.fillStyle = 'rgba(255, 184, 0, 0.45)';
          for (let p = 0; p < chip.pins; p++) {
            const px = x0 + 5 + (p * (chip.rw - 10)) / Math.max(1, chip.pins - 1);
            ctx.fillRect(px - 1, y0 - 4, 2, 4);
            ctx.fillRect(px - 1, y0 + chip.rh, 2, 4);
          }
        }
      }

      // 4. Motherboard 45° Copper/Cyan PCB Bus Traces, Gold Solder Vias & Gliding Data Pulses
      for (const route of routes) {
        const pts = route.points.map(([nx, ny]) => [nx * w, ny * h] as [number, number]);

        // Trace line
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.14)';
        ctx.lineWidth = route.width;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i][0], pts[i][1]);
        }
        ctx.stroke();

        // Gold solder vias at intermediate corners & terminal pad
        for (let i = 1; i < pts.length; i++) {
          const [vx, vy] = pts[i];
          ctx.beginPath();
          ctx.arc(vx, vy, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = '#070B14';
          ctx.fill();
          ctx.strokeStyle = i === pts.length - 1 ? 'rgba(255, 184, 0, 0.65)' : 'rgba(0, 240, 255, 0.38)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // Compute total path length to glide a crisp signal packet along the trace
        let totalLen = 0;
        const segLens: number[] = [];
        for (let i = 1; i < pts.length; i++) {
          const len = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          segLens.push(len);
          totalLen += len;
        }
        if (totalLen > 1) {
          const progress = (t * route.speed + route.phase) % 1;
          let targetDist = progress * totalLen;
          let px = pts[0][0];
          let py = pts[0][1];
          for (let i = 0; i < segLens.length; i++) {
            if (targetDist <= segLens[i]) {
              const frac = segLens[i] > 0 ? targetDist / segLens[i] : 0;
              px = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac;
              py = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac;
              break;
            }
            targetDist -= segLens[i];
          }

          // Crisp glowing signal packet
          const glow = ctx.createRadialGradient(px, py, 0, px, py, 9);
          glow.addColorStop(0, route.color);
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(px, py, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 5. Subtle Diagnostic Scanline Sweep (matches CPU board HUD polish)
      const scanY = ((t * 48) % (h + 120)) - 60;
      const scanGrad = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
      scanGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      scanGrad.addColorStop(0.5, 'rgba(0, 240, 255, 0.055)');
      scanGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 30, w, 60);

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full"
    />
  );
}
