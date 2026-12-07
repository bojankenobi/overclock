import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Swords, X, Zap } from 'lucide-react';
import { getPlayerLevelInfo } from '../shared/economy';
import type { OverallLeaderboardEntry } from '../shared/types';

interface QuantumNeuralMapProps {
  entries: OverallLeaderboardEntry[];
  currentUsername: string | null;
  rigName: string;
  onChallengePlayer: (targetUsername: string) => void;
  onClose: () => void;
}

interface PlexusNode3D {
  x: number; // -1..1
  y: number; // -1..1
  z: number; // -1..1
  vx: number;
  vy: number;
  vz: number;
  baseSize: number;
  flare: boolean;
  entry?: OverallLeaderboardEntry;
  isMe?: boolean;
  color: string;
}

/**
 * Futuristic 3D Plexus Neural Constellation for the OVERCLOCK Quantum Neural Grid.
 * Combines a living 3D triangulated neural mesh with glowing starburst flares,
 * surging electron currents, and clickable Top Player Super-Neurons.
 */
export function QuantumNeuralMap({
  entries,
  currentUsername,
  rigName,
  onChallengePlayer,
  onClose,
}: QuantumNeuralMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<OverallLeaderboardEntry | null>(
    entries[0] ?? null
  );
  const pulseTimeRef = useRef<number>(0);

  const top = entries.slice(0, 12);
  const totalPower = Math.max(1, top.reduce((acc, e) => acc + e.powerScore, 0));
  const maxScore = Math.max(1, ...top.map((e) => e.powerScore));

  const screenPlayersRef = useRef<
    Array<{ entry: OverallLeaderboardEntry; isMe: boolean; sx: number; sy: number; r: number }>
  >([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let rotX = 0;
    let rotY = 0;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetRotY = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.65;
      targetRotX = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.45;
    };
    canvas.addEventListener('pointermove', onMove, { passive: true });

    // Deterministic pseudo-random helper
    const seeded = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };

    // 1. Create Player Super-Neurons in 3D space
    const nodes: PlexusNode3D[] = top.map((entry, idx) => {
      const ratio = Math.max(0.3, entry.powerScore / maxScore);
      const isMe = Boolean(
        currentUsername && entry.username.toLowerCase() === currentUsername.toLowerCase()
      );
      const theta = idx === 0 ? 0 : idx * 2.39996; // golden angle spiral
      const dist = idx === 0 ? 0.04 : 0.28 + (idx / Math.max(1, top.length)) * 0.54;
      const z = idx === 0 ? 0.35 : (seeded(idx * 13 + 7) - 0.5) * 0.7;
      return {
        x: Math.cos(theta) * dist,
        y: Math.sin(theta) * dist * 0.78,
        z,
        vx: (seeded(idx * 3 + 1) - 0.5) * 0.018,
        vy: (seeded(idx * 5 + 2) - 0.5) * 0.018,
        vz: (seeded(idx * 7 + 3) - 0.5) * 0.014,
        baseSize: idx === 0 ? 7.5 : 4.2 + ratio * 3.0,
        flare: true,
        entry,
        isMe,
        color: idx === 0 ? '#FFB800' : isMe ? '#00F0FF' : '#38BDF8',
      };
    });

    // 2. Create 64 ambient 3D plexus constellation micro-neurons
    const ambientCount = 64;
    for (let i = 0; i < ambientCount; i++) {
      const k = i + 50;
      nodes.push({
        x: (seeded(k * 11) - 0.5) * 1.9,
        y: (seeded(k * 17) - 0.5) * 1.65,
        z: (seeded(k * 23) - 0.5) * 1.4,
        vx: (seeded(k * 29) - 0.5) * 0.032,
        vy: (seeded(k * 31) - 0.5) * 0.032,
        vz: (seeded(k * 37) - 0.5) * 0.025,
        baseSize: 1.4 + seeded(k * 41) * 2.1,
        flare: i % 5 === 0,
        color: i % 6 === 0 ? '#00FF88' : i % 3 === 0 ? '#7DD3FC' : '#00F0FF',
      });
    }

    let lastTime = performance.now();

    const drawStarFlare = (
      ctx: CanvasRenderingContext2D,
      sx: number,
      sy: number,
      r: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3.6);
      g.addColorStop(0, '#FFFFFF');
      g.addColorStop(0.25, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Razor-sharp 4-point futuristic lens flare cross
      ctx.strokeStyle = '#E0F7FF';
      ctx.lineWidth = 0.9;
      const ray = r * 2.4;
      ctx.beginPath();
      ctx.moveTo(sx - ray, sy);
      ctx.lineTo(sx + ray, sy);
      ctx.moveTo(sx, sy - ray);
      ctx.lineTo(sx, sy + ray);
      ctx.stroke();
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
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
      rotY += (targetRotY + Math.sin(t * 0.25) * 0.14 - rotY) * 0.05;
      rotX += (targetRotX + Math.cos(t * 0.2) * 0.08 - rotX) * 0.05;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep Futuristic Teal-Obsidian Void (matches reference artwork)
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      bg.addColorStop(0, '#061B26');
      bg.addColorStop(0.5, '#030E15');
      bg.addColorStop(1, '#01060A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Pulse wave if player triggered Emit Grid Pulse
      const pulseAge = pulseTimeRef.current > 0 ? (now - pulseTimeRef.current) / 1100 : -1;
      if (pulseAge >= 0 && pulseAge < 1) {
        const pr = Math.max(w, h) * 0.65 * pulseAge;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, pr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - pulseAge) * 0.65})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 2. Update gentle 3D drift & project all nodes into 2D perspective
      const fov = Math.min(w, h) * 0.78;
      const projected = nodes.map((n) => {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        n.z += n.vz * dt;
        const limX = n.entry ? 0.88 : 1.05;
        const limY = n.entry ? 0.78 : 0.92;
        if (n.x > limX || n.x < -limX) n.vx *= -1;
        if (n.y > limY || n.y < -limY) n.vy *= -1;
        if (n.z > 0.75 || n.z < -0.75) n.vz *= -1;

        // 3D rotation
        const rx = n.x * cosY - n.z * sinY;
        const rz1 = n.x * sinY + n.z * cosY;
        const ry = n.y * cosX - rz1 * sinX;
        const rz = n.y * sinX + rz1 * cosX;

        const perspective = 2.4 / (2.4 - rz);
        const sx = w * 0.5 + rx * fov * 0.58 * perspective;
        const sy = h * 0.5 + ry * fov * 0.52 * perspective;
        const depthAlpha = Math.max(0.22, Math.min(1, (rz + 1.1) / 1.85));
        return { node: n, sx, sy, rz, perspective, depthAlpha };
      });

      // 3. Draw 3D Plexus Connections & Gliding Electrons between close nodes
      const linkDist = Math.min(w, h) * 0.24;
      const linkDistSq = linkDist * linkDist;
      let electronCounter = 0;

      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dSq = dx * dx + dy * dy;
          if (dSq > linkDistSq) continue;

          const dist = Math.sqrt(dSq);
          const prox = 1 - dist / linkDist;
          const isPlayerLink = Boolean(a.node.entry || b.node.entry);
          const alpha = prox * Math.min(a.depthAlpha, b.depthAlpha) * (isPlayerLink ? 0.55 : 0.34);

          ctx.strokeStyle =
            a.node.isMe || b.node.isMe
              ? `rgba(0, 240, 255, ${Math.min(0.85, alpha * 1.45).toFixed(3)})`
              : `rgba(125, 211, 252, ${alpha.toFixed(3)})`;
          ctx.lineWidth = isPlayerLink ? 1.15 : 0.7;
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();

          // Live surging electrons traveling along key synaptic filaments
          if ((isPlayerLink || (i + j) % 9 === 0) && electronCounter < 36) {
            electronCounter++;
            const speed = 0.28 + ((i * 7 + j) % 5) * 0.09;
            const p = (t * speed + (i + j) * 0.13) % 1;
            const ex = a.sx + (b.sx - a.sx) * p;
            const ey = a.sy + (b.sy - a.sy) * p;
            ctx.fillStyle = a.node.isMe || b.node.isMe ? '#00F0FF' : '#E0F7FF';
            ctx.globalAlpha = Math.min(1, alpha * 2.2);
            ctx.beginPath();
            ctx.arc(ex, ey, isPlayerLink ? 1.8 : 1.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      }

      // 4. Draw Nodes back-to-front by Z depth
      projected.sort((a, b) => a.rz - b.rz);
      const nextHits: Array<{
        entry: OverallLeaderboardEntry;
        isMe: boolean;
        sx: number;
        sy: number;
        r: number;
      }> = [];

      for (const item of projected) {
        const { node, sx, sy, perspective, depthAlpha } = item;
        const r = node.baseSize * perspective;

        if (node.flare || node.entry) {
          drawStarFlare(ctx, sx, sy, r, node.color, depthAlpha * (node.entry ? 0.95 : 0.65));
        }

        // Core neuron dot
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = node.entry ? '#FFFFFF' : node.color;
        ctx.globalAlpha = depthAlpha;
        ctx.fill();
        if (node.entry) {
          ctx.strokeStyle = node.color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Player label
        if (node.entry) {
          const shortName =
            node.entry.username.length > 11
              ? `${node.entry.username.slice(0, 10)}…`
              : node.entry.username;
          ctx.font = node.isMe
            ? '700 10.5px ui-monospace, monospace'
            : '600 9.5px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = node.isMe ? '#00F0FF' : '#E2E8F0';
          ctx.fillText(`#${node.entry.rank} ${shortName}`, sx, sy + r + 13);

          nextHits.push({
            entry: node.entry,
            isMe: Boolean(node.isMe),
            sx,
            sy,
            r: r + 14,
          });
        }
      }

      screenPlayersRef.current = nextHits;
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
    };
  }, [currentUsername, maxScore, top.length]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let hit: { entry: OverallLeaderboardEntry; isMe: boolean } | null = null;
    let bestDist = Infinity;
    for (const item of screenPlayersRef.current) {
      const d = Math.hypot(x - item.sx, y - item.sy);
      if (d <= item.r && d < bestDist) {
        bestDist = d;
        hit = { entry: item.entry, isMe: item.isMe };
      }
    }

    if (hit) {
      setSelectedEntry(hit.entry);
      if (hit.isMe) {
        pulseTimeRef.current = performance.now();
      }
    } else {
      // Clicking empty space also sends a subtle neural pulse
      pulseTimeRef.current = performance.now();
    }
  };

  const activeEntry = selectedEntry ?? top[0] ?? null;
  const activeLvl = activeEntry ? getPlayerLevelInfo(activeEntry.powerScore) : null;
  const activeShare = activeEntry
    ? Math.max(1, Math.round((activeEntry.powerScore / totalPower) * 100))
    : 0;
  const activeIsMe = Boolean(
    activeEntry &&
      currentUsername &&
      activeEntry.username.toLowerCase() === currentUsername.toLowerCase()
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#01060A]/90 backdrop-blur-md p-2.5 sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-label="Quantum Neural Grid"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl h-[88vh] max-h-[680px] rounded-2xl cyber-panel overflow-hidden flex flex-col"
      >
        {/* Top Header */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800/80 bg-[#040B12]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Zap className="w-4 h-4 text-[#00F0FF] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight truncate">
                QUANTUM NEURAL GRID · 3D PLEXUS
              </h2>
              <p className="font-mono text-[10px] text-slate-400 truncate">
                {top.length} Player Super-Neurons · Move cursor to orbit · Click any neuron
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Neural Grid"
            className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive 3D Plexus Canvas Viewport */}
        <div className="relative flex-1 min-h-0 w-full bg-[#01060A]">
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-full block cursor-crosshair"
          />
        </div>

        {/* Bottom Selected Neuron Telemetry Bar */}
        {activeEntry && activeLvl && (
          <div className="shrink-0 px-4 py-3 border-t border-slate-800/80 bg-[#040B12] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 rounded bg-[#00F0FF]/15 border border-[#00F0FF]/40 text-[#00F0FF] font-bold">
                #{activeEntry.rank}
              </span>
              <div className="min-w-0">
                <div className="text-white font-bold truncate">
                  u/{activeEntry.username}{' '}
                  {activeIsMe && <span className="text-[#00F0FF] text-[10px]">({rigName})</span>}
                </div>
                <div className="text-[10px] text-slate-400">
                  LVL {activeLvl.level} {activeLvl.title} · Grid Share:{' '}
                  <strong className="text-[#00FF88]">{activeShare}%</strong> ·{' '}
                  <strong className="text-[#00F0FF]">{activeEntry.powerScore} PTS</strong>
                </div>
              </div>
            </div>

            {activeIsMe ? (
              <button
                type="button"
                onClick={() => {
                  pulseTimeRef.current = performance.now();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B2233] border border-[#00F0FF]/50 text-[#00F0FF] hover:bg-[#103048] text-xs font-semibold cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Emit Grid Pulse</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onChallengePlayer(activeEntry.username);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2C131C] border border-[#FF4460]/60 text-[#FF5C77] hover:bg-[#3D1A26] text-xs font-semibold cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Challenge 1v1</span>
              </button>
            )}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
