import React from 'react';
import type { OverallLeaderboardEntry } from '../shared/types';

interface QuantumNeuralMapProps {
  entries: OverallLeaderboardEntry[];
  currentUsername: string | null;
  onChallengePlayer?: (targetUsername: string) => void;
}

/**
 * Interactive Quantum Neural Grid visualization:
 * Every top player is rendered as a living Neuron whose radius & influence grow with their Power Score.
 * Clicking another player's neuron launches a 1v1 Arena challenge directly.
 */
export function QuantumNeuralMap({
  entries,
  currentUsername,
  onChallengePlayer,
}: QuantumNeuralMapProps) {
  const top = entries.slice(0, 10);
  if (top.length === 0) return null;

  const maxScore = Math.max(1, ...top.map((e) => e.powerScore));
  const cx = 220;
  const cy = 68;

  // Place #1 at the center core, #2-#4 on inner ring, #5-#10 on outer neural ring
  const nodes = top.map((entry, idx) => {
    let x = cx;
    let y = cy;
    if (idx > 0 && idx <= 3) {
      const angle = ((idx - 1) / 3) * Math.PI * 2 - Math.PI / 2;
      x = cx + Math.cos(angle) * 76;
      y = cy + Math.sin(angle) * 34;
    } else if (idx > 3) {
      const angle = ((idx - 4) / Math.max(1, top.length - 4)) * Math.PI * 2 + 0.35;
      x = cx + Math.cos(angle) * 158;
      y = cy + Math.sin(angle) * 48;
    }
    const ratio = Math.max(0.25, entry.powerScore / maxScore);
    const radius = idx === 0 ? 14 : 6.5 + ratio * 6.5;
    const isMe = Boolean(
      currentUsername && entry.username.toLowerCase() === currentUsername.toLowerCase()
    );
    const color =
      idx === 0 ? '#FFB800' : isMe ? '#00F0FF' : idx <= 2 ? '#00FF88' : '#38BDF8';
    return { entry, x, y, radius, isMe, color, idx };
  });

  return (
    <div className="relative px-3 py-2 bg-gradient-to-b from-[#070C16] to-[#0A101E] border-b border-slate-800/80 overflow-hidden">
      <div className="flex items-center justify-between font-mono text-[10px] mb-1">
        <span className="text-[#00F0FF] font-bold tracking-wider">
          QUANTUM NEURAL GRID · LIVE TERRITORY
        </span>
        <span className="text-slate-400">
          {top.length} {top.length === 1 ? 'Neuron' : 'Neurons'} online
        </span>
      </div>

      <svg
        viewBox="0 0 440 136"
        className="w-full h-28 sm:h-32 select-none"
        role="img"
        aria-label="Quantum Neural Grid player territory map"
      >
        <defs>
          <radialGradient id="neuralCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#060911" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle ambient field */}
        <ellipse cx={cx} cy={cy} rx="185" ry="58" fill="url(#neuralCoreGlow)" />
        <ellipse
          cx={cx}
          cy={cy}
          rx="76"
          ry="34"
          fill="none"
          stroke="rgba(0,240,255,0.12)"
          strokeDasharray="3 4"
        />
        <ellipse
          cx={cx}
          cy={cy}
          rx="158"
          ry="48"
          fill="none"
          stroke="rgba(0,240,255,0.08)"
          strokeDasharray="2 5"
        />

        {/* Synaptic connections between center core and outer neurons */}
        {nodes.map((n, i) => {
          if (i === 0) return null;
          const target = i <= 3 ? nodes[0] : nodes[((i - 1) % Math.min(3, nodes.length - 1)) + 1] ?? nodes[0];
          return (
            <line
              key={`link-${n.entry.username}`}
              x1={n.x}
              y1={n.y}
              x2={target.x}
              y2={target.y}
              stroke={n.isMe ? 'rgba(0,240,255,0.55)' : 'rgba(56,189,248,0.22)'}
              strokeWidth={n.isMe ? 1.5 : 1}
            />
          );
        })}

        {/* Player Neurons */}
        {nodes.map((n) => {
          const clickable = !n.isMe && Boolean(onChallengePlayer);
          const shortName =
            n.entry.username.length > 10
              ? `${n.entry.username.slice(0, 9)}…`
              : n.entry.username;
          return (
            <g
              key={n.entry.username}
              onClick={() => {
                if (clickable && onChallengePlayer) {
                  onChallengePlayer(n.entry.username);
                }
              }}
              className={clickable ? 'cursor-pointer' : ''}
            >
              <title>
                #{n.entry.rank} u/{n.entry.username} — {n.entry.powerScore} PTS
                {clickable ? ' (Click to challenge 1v1)' : ''}
              </title>
              <circle
                cx={n.x}
                cy={n.y}
                r={n.radius + 5}
                fill={n.color}
                fillOpacity={n.idx === 0 || n.isMe ? 0.2 : 0.1}
              />
              <circle
                cx={n.x}
                cy={n.y}
                r={n.radius}
                fill="#070C16"
                stroke={n.color}
                strokeWidth={n.isMe || n.idx === 0 ? 2 : 1.4}
              />
              <text
                x={n.x}
                y={n.y + 3}
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize={n.idx === 0 ? '9' : '7.5'}
                fontFamily="monospace"
                fontWeight="700"
              >
                #{n.entry.rank}
              </text>
              <text
                x={n.x}
                y={n.y + n.radius + 10}
                textAnchor="middle"
                fill={n.isMe ? '#00F0FF' : '#94A3B8'}
                fontSize="8"
                fontFamily="monospace"
              >
                {shortName}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
