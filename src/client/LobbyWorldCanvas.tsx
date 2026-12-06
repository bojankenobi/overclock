import React, { useEffect, useRef } from 'react';

/**
 * Living 3D perspective cyber-mainframe backdrop for the OVERCLOCK Command Lobby.
 * Renders a scrolling Tron horizon grid, floating 3D isometric hardware pillars,
 * traveling light-cycle data streams, and rising ambient energy particles with subtle parallax.
 */
export function LobbyWorldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Pre-seed ambient rising particles
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      speed: 0.025 + ((i * 17) % 10) * 0.005,
      size: 1.2 + (i % 3) * 0.85,
      color: i % 4 === 0 ? '#FFB800' : i % 3 === 0 ? '#00FF88' : i % 5 === 0 ? '#FF3B5C' : '#00F0FF',
    }));

    // Floating 3D isometric hardware towers flanking the center
    const pillars = [
      { rx: 0.11, ry: 0.34, scale: 1.05, phase: 0.2, color: '#00F0FF', accent: '#083344' },
      { rx: 0.18, ry: 0.66, scale: 0.85, phase: 1.6, color: '#00FF88', accent: '#062C1E' },
      { rx: 0.89, ry: 0.32, scale: 1.05, phase: 2.8, color: '#C084FC', accent: '#241136' },
      { rx: 0.83, ry: 0.68, scale: 0.88, phase: 4.1, color: '#FFB800', accent: '#312107' },
      { rx: 0.06, ry: 0.54, scale: 0.65, phase: 5.0, color: '#FF3B5C', accent: '#330B14' },
      { rx: 0.94, ry: 0.52, scale: 0.68, phase: 0.9, color: '#00F0FF', accent: '#082F49' },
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

      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      const t = now * 0.001;
      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep cyber sky gradient
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#040710');
      bg.addColorStop(0.45, '#070E1E');
      bg.addColorStop(0.55, '#0A1328');
      bg.addColorStop(1, '#04060C');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      const horizonY = h * 0.46 - mouseY * 14;
      const vanishX = w * 0.5 - mouseX * 26;

      // Pulsing Mainframe Horizon Core Glow
      const coreRadius = Math.min(w, h) * (0.34 + Math.sin(t * 1.4) * 0.02);
      const coreGlow = ctx.createRadialGradient(vanishX, horizonY, 8, vanishX, horizonY, coreRadius);
      coreGlow.addColorStop(0, 'rgba(0, 240, 255, 0.34)');
      coreGlow.addColorStop(0.35, 'rgba(168, 85, 247, 0.14)');
      coreGlow.addColorStop(0.7, 'rgba(255, 59, 92, 0.06)');
      coreGlow.addColorStop(1, 'rgba(4, 7, 16, 0)');
      ctx.fillStyle = coreGlow;
      ctx.fillRect(0, 0, w, h);

      // Horizon energy line
      const hLineGrad = ctx.createLinearGradient(0, horizonY, w, horizonY);
      hLineGrad.addColorStop(0, 'rgba(0, 240, 255, 0)');
      hLineGrad.addColorStop(0.25, 'rgba(0, 240, 255, 0.35)');
      hLineGrad.addColorStop(0.5, 'rgba(0, 255, 136, 0.75)');
      hLineGrad.addColorStop(0.75, 'rgba(192, 132, 252, 0.35)');
      hLineGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
      ctx.strokeStyle = hLineGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      // 3D Perspective Floor Grid (scrolling smoothly toward camera)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, w, h - horizonY);
      ctx.clip();

      const gridFloorH = h - horizonY;
      const numVLines = 22;
      for (let i = -numVLines; i <= numVLines; i++) {
        const spread = i / 8;
        const bottomX = vanishX + spread * w * 0.62;
        const alpha = Math.max(0.05, 0.28 - Math.abs(i) * 0.011);
        ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, h + 10);
        ctx.stroke();

        // Traveling neon data pulses shooting along grid rails
        if (i % 3 === 0) {
          const p = (t * (0.42 + (Math.abs(i) % 4) * 0.09) + (i + 12) * 0.17) % 1;
          const depthP = p * p; // perspective acceleration
          const px = vanishX + (bottomX - vanishX) * depthP;
          const py = horizonY + gridFloorH * depthP;
          const pr = 1.5 + depthP * 3.2;
          ctx.fillStyle = i % 6 === 0 ? '#00FF88' : i % 9 === 0 ? '#FFB800' : '#00F0FF';
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Horizontal perspective depth rings scrolling toward viewer
      const numHLines = 14;
      const scrollOffset = (t * 0.65) % 1;
      for (let j = 0; j < numHLines; j++) {
        const raw = (j + scrollOffset) / numHLines;
        const depth = raw * raw * raw;
        const y = horizonY + depth * gridFloorH;
        const alpha = 0.06 + depth * 0.32;
        ctx.strokeStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.8 + depth * 1.1;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      // Upper Cyber Ceiling Reflection Grid (subtle inverted depth)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, horizonY);
      ctx.clip();
      for (let i = -12; i <= 12; i += 2) {
        const topX = vanishX + (i / 6) * w * 0.55;
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(topX, -10);
        ctx.stroke();
      }
      ctx.restore();

      // Floating 3D Isometric Hardware Pillars flanking the lobby
      if (w >= 640) {
        for (const p of pillars) {
          const px = w * p.rx - mouseX * (18 * p.scale);
          const py = h * p.ry + Math.sin(t * 1.6 + p.phase) * 10 - mouseY * (12 * p.scale);
          const tw = 26 * p.scale;
          const th = tw * 0.54;
          const extrude = 34 * p.scale + Math.sin(t * 2.2 + p.phase) * 6;

          // Glow aura
          const g = ctx.createRadialGradient(px, py, 2, px, py, tw * 2.4);
          g.addColorStop(0, `${p.color}33`);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, tw * 2.4, 0, Math.PI * 2);
          ctx.fill();

          // Top diamond face
          ctx.beginPath();
          ctx.moveTo(px, py - th);
          ctx.lineTo(px + tw, py);
          ctx.lineTo(px, py + th);
          ctx.lineTo(px - tw, py);
          ctx.closePath();
          ctx.fillStyle = p.accent;
          ctx.fill();
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Left face
          ctx.beginPath();
          ctx.moveTo(px - tw, py);
          ctx.lineTo(px, py + th);
          ctx.lineTo(px, py + th + extrude);
          ctx.lineTo(px - tw, py + extrude);
          ctx.closePath();
          ctx.fillStyle = 'rgba(8, 14, 26, 0.88)';
          ctx.fill();
          ctx.strokeStyle = `${p.color}88`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Right face
          ctx.beginPath();
          ctx.moveTo(px, py + th);
          ctx.lineTo(px + tw, py);
          ctx.lineTo(px + tw, py + extrude);
          ctx.lineTo(px, py + th + extrude);
          ctx.closePath();
          ctx.fillStyle = 'rgba(4, 8, 16, 0.92)';
          ctx.fill();
          ctx.strokeStyle = `${p.color}66`;
          ctx.stroke();
        }
      }

      // Rising ambient overclock energy sparks
      for (const pt of particles) {
        const yFrac = (pt.y - t * pt.speed) % 1;
        const py = (yFrac < 0 ? yFrac + 1 : yFrac) * h;
        const px = pt.x * w + Math.sin(t * 1.3 + pt.x * 12) * 14;
        ctx.globalAlpha = 0.25 + 0.45 * Math.sin(t * 3 + pt.x * 20);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(px, py, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 w-full h-full"
    />
  );
}
