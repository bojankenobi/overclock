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

interface PlacedNeuron {
  entry: OverallLeaderboardEntry;
  nx: number; // normalized -1..1
  ny: number; // normalized -1..1
  radius: number;
  height: number;
  isMe: boolean;
  color: string;
  idx: number;
}

/**
 * Dedicated full-viewport 2.5D Interactive Quantum Neural Grid.
 * Every player is an extruded 2.5D Neuron Core on a living silicon plane,
 * with live electrons and electric currents surging between neurons.
 * Hover to inspect, click your own neuron to emit a grid pulse, or click a rival to 1v1 challenge.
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

  // Build deterministic 2.5D layout on the isometric plane
  const neuronsRef = useRef<PlacedNeuron[]>([]);
  neuronsRef.current = top.map((entry, idx) => {
    let nx = 0;
    let ny = 0;
    if (idx > 0 && idx <= 4) {
      const a = ((idx - 1) / 4) * Math.PI * 2 + 0.45;
      nx = Math.cos(a) * 0.42;
      ny = Math.sin(a) * 0.42;
    } else if (idx > 4) {
      const a = ((idx - 5) / Math.max(1, top.length - 5)) * Math.PI * 2 + 0.15;
      nx = Math.cos(a) * 0.82;
      ny = Math.sin(a) * 0.78;
    }
    const ratio = Math.max(0.25, entry.powerScore / maxScore);
    const isMe = Boolean(
      currentUsername && entry.username.toLowerCase() === currentUsername.toLowerCase()
    );
    const color =
      idx === 0 ? '#FFB800' : isMe ? '#00F0FF' : idx <= 2 ? '#00FF88' : '#38BDF8';
    return {
      entry,
      nx,
      ny,
      radius: idx === 0 ? 22 : 11 + ratio * 9,
      height: idx === 0 ? 34 : 14 + ratio * 18,
      isMe,
      color,
      idx,
    };
  });

  // Track screen positions for accurate click/hover picking
  const screenNodesRef = useRef<Array<{ neuron: PlacedNeuron; sx: number; sy: number; r: number }>>(
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let rafId = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothX = 0;
    let smoothY = 0;

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };
    canvas.addEventListener('pointermove', onMove, { passive: true });

    const render = (now: number) => {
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

      smoothX += (pointerX - smoothX) * 0.08;
      smoothY += (pointerY - smoothY) * 0.08;

      const t = now * 0.001;
      const cx = w * 0.5 - smoothX * 16;
      const cy = h * 0.53 - smoothY * 10;
      const rx = Math.min(w * 0.44, 340);
      const ry = Math.min(h * 0.36, 175);

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Deep Obsidian Quantum Field Backdrop
      const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.65);
      bg.addColorStop(0, '#0E1A2E');
      bg.addColorStop(0.55, '#070C16');
      bg.addColorStop(1, '#04060B');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // 2. 2.5D Isometric Silicon Grid Plane
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
      ctx.lineWidth = 1;
      const gridLines = 8;
      for (let i = -gridLines; i <= gridLines; i++) {
        const u = i / gridLines;
        // Isometric diamond lines
        const x0 = cx + (u - 1) * rx * 0.72;
        const y0 = cy + (u + 1) * ry * 0.72;
        const x1 = cx + (u + 1) * rx * 0.72;
        const y1 = cy + (u - 1) * ry * 0.72;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();

        const x2 = cx + (-1 - u) * rx * 0.72;
        const y2 = cy + (-1 + u) * ry * 0.72;
        const x3 = cx + (1 - u) * rx * 0.72;
        const y3 = cy + (1 + u) * ry * 0.72;
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.stroke();
      }

      // Concentric 2.5D energy rings
      [0.42, 0.82].forEach((scale, idx) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * scale, ry * scale, 0, 0, Math.PI * 2);
        ctx.strokeStyle = idx === 0 ? 'rgba(0, 240, 255, 0.18)' : 'rgba(56, 189, 248, 0.10)';
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Expanding pulse ring when player clicks their own neuron
      if (pulseTimeRef.current > 0) {
        const age = (now - pulseTimeRef.current) / 900;
        if (age < 1) {
          ctx.beginPath();
          ctx.ellipse(cx, cy, rx * (0.1 + age * 1.1), ry * (0.1 + age * 1.1), 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - age) * 0.75})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }

      const placed = neuronsRef.current.map((n) => ({
        neuron: n,
        baseX: cx + n.nx * rx,
        baseY: cy + n.ny * ry,
      }));

      // 3. Synaptic Conduits + Live Surging Electrons & Electric Current
      const links: Array<[number, number]> = [];
      for (let i = 1; i < placed.length; i++) {
        if (i <= 4) {
          links.push([0, i]);
          if (i < 4) links.push([i, i + 1]);
          else links.push([4, 1]);
        } else {
          const parentIdx = ((i - 5) % Math.min(4, Math.max(1, placed.length - 1))) + 1;
          links.push([parentIdx < placed.length ? parentIdx : 0, i]);
        }
      }

      for (let li = 0; li < links.length; li++) {
        const [aIdx, bIdx] = links[li];
        const a = placed[aIdx];
        const b = placed[bIdx];
        if (!a || !b) continue;

        // Base synaptic conduit
        ctx.strokeStyle =
          a.neuron.isMe || b.neuron.isMe
            ? 'rgba(0, 240, 255, 0.36)'
            : 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = a.neuron.isMe || b.neuron.isMe ? 1.6 : 1.1;
        ctx.beginPath();
        ctx.moveTo(a.baseX, a.baseY);
        ctx.lineTo(b.baseX, b.baseY);
        ctx.stroke();

        // Subtle electric arc shimmer
        const mx = (a.baseX + b.baseX) * 0.5 + Math.sin(t * 7 + li * 2.1) * 3;
        const my = (a.baseY + b.baseY) * 0.5 - 6 + Math.cos(t * 6 + li) * 2;
        ctx.strokeStyle =
          li % 3 === 0 ? 'rgba(0, 255, 136, 0.24)' : 'rgba(0, 240, 255, 0.22)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(a.baseX, a.baseY - a.neuron.height * 0.5);
        ctx.quadraticCurveTo(mx, my, b.baseX, b.baseY - b.neuron.height * 0.5);
        ctx.stroke();

        // 2 fast electrons gliding along each conduit in opposite directions
        for (let eIdx = 0; eIdx < 2; eIdx++) {
          const speed = 0.34 + ((li + eIdx) % 4) * 0.08;
          const rawP = (t * speed + li * 0.19 + eIdx * 0.5) % 1;
          const p = eIdx === 0 ? rawP : 1 - rawP;
          const ex = a.baseX + (b.baseX - a.baseX) * p;
          const ey = a.baseY + (b.baseY - a.baseY) * p;

          const eGlow = ctx.createRadialGradient(ex, ey, 0, ex, ey, 7);
          const eColor = eIdx === 0 ? '#00F0FF' : li % 2 === 0 ? '#00FF88' : '#FFB800';
          eGlow.addColorStop(0, eColor);
          eGlow.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = eGlow;
          ctx.beginPath();
          ctx.arc(ex, ey, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(ex, ey, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 4. Draw 2.5D Extruded Isometric Neurons sorted back-to-front by baseY
      const sorted = [...placed].sort((a, b) => a.baseY - b.baseY);
      const nextScreenNodes: Array<{ neuron: PlacedNeuron; sx: number; sy: number; r: number }> = [];

      for (const item of sorted) {
        const { neuron, baseX, baseY } = item;
        const bob = Math.sin(t * 2.2 + neuron.idx * 1.1) * 2.5;
        const topY = baseY - neuron.height + bob;
        const r = neuron.radius;
        const ryNode = r * 0.55;

        // Ground shadow / territory ring
        ctx.beginPath();
        ctx.ellipse(baseX, baseY, r * 1.45, ryNode * 1.45, 0, 0, Math.PI * 2);
        ctx.fillStyle = `${neuron.color}1C`;
        ctx.fill();
        ctx.strokeStyle = `${neuron.color}55`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Extruded 2.5D vertical core pillar
        const pillarGrad = ctx.createLinearGradient(baseX - r, topY, baseX + r, baseY);
        pillarGrad.addColorStop(0, `${neuron.color}44`);
        pillarGrad.addColorStop(0.5, 'rgba(10, 18, 34, 0.92)');
        pillarGrad.addColorStop(1, 'rgba(5, 9, 18, 0.96)');
        ctx.fillStyle = pillarGrad;
        ctx.beginPath();
        ctx.moveTo(baseX - r, topY);
        ctx.lineTo(baseX - r, baseY);
        ctx.ellipse(baseX, baseY, r, ryNode, 0, Math.PI, 0, true);
        ctx.lineTo(baseX + r, topY);
        ctx.closePath();
        ctx.fill();

        // Top glowing neuron cap
        ctx.beginPath();
        ctx.ellipse(baseX, topY, r, ryNode, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1426';
        ctx.fill();
        ctx.strokeStyle = neuron.color;
        ctx.lineWidth = neuron.isMe || neuron.idx === 0 ? 2.2 : 1.5;
        ctx.stroke();

        // Inner pulsing energy core orb
        const orbGrad = ctx.createRadialGradient(baseX, topY, 1, baseX, topY, r * 0.75);
        orbGrad.addColorStop(0, '#FFFFFF');
        orbGrad.addColorStop(0.45, neuron.color);
        orbGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.ellipse(baseX, topY, r * 0.72, ryNode * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rank + username label
        ctx.font = '700 10px ui-monospace, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(`#${neuron.entry.rank}`, baseX, topY - ryNode - 5);

        const shortName =
          neuron.entry.username.length > 11
            ? `${neuron.entry.username.slice(0, 10)}…`
            : neuron.entry.username;
        ctx.font = neuron.isMe ? '700 10px ui-monospace, monospace' : '500 9.5px ui-monospace, monospace';
        ctx.fillStyle = neuron.isMe ? '#00F0FF' : '#CBD5E1';
        ctx.fillText(shortName, baseX, baseY + ryNode + 13);

        nextScreenNodes.push({ neuron, sx: baseX, sy: (topY + baseY) * 0.5, r: r + 10 });
      }

      screenNodesRef.current = nextScreenNodes;
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onMove);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Pick closest neuron within hit radius
    let hit: PlacedNeuron | null = null;
    let bestDist = Infinity;
    for (const item of screenNodesRef.current) {
      const d = Math.hypot(x - item.sx, y - item.sy);
      if (d <= item.r + 12 && d < bestDist) {
        bestDist = d;
        hit = item.neuron;
      }
    }

    if (hit) {
      setSelectedEntry(hit.entry);
      if (hit.isMe) {
        pulseTimeRef.current = performance.now();
      }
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040710]/90 backdrop-blur-md p-2.5 sm:p-4"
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
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-800/80 bg-[#080D18]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Zap className="w-4 h-4 text-[#00F0FF] shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-sm sm:text-base font-bold text-white tracking-tight truncate">
                QUANTUM NEURAL GRID · 2.5D LIVE MAP
              </h2>
              <p className="font-mono text-[10px] text-slate-400 truncate">
                {top.length} Active Neurons · Click any neuron to inspect or challenge 1v1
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

        {/* Interactive 2.5D Canvas Viewport */}
        <div className="relative flex-1 min-h-0 w-full bg-[#050810]">
          {top.length === 0 ? (
            <div className="h-full flex items-center justify-center p-6 text-center font-mono text-xs text-slate-400">
              Complete any module to ignite your Neuron in the Quantum Grid!
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="w-full h-full block cursor-pointer"
            />
          )}
        </div>

        {/* Bottom Selected Neuron Telemetry Bar */}
        {activeEntry && activeLvl && (
          <div className="shrink-0 px-4 py-3 border-t border-slate-800/80 bg-[#080D18] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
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
