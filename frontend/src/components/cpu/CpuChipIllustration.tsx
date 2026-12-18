import { useId } from "react";

import { cn } from "@/lib/utils";

interface CpuChipIllustrationProps {
  className?: string;
}

/**
 * Decorative isometric CPU die with circuit traces for the CPU Information
 * panel. Purely presentational (aria-hidden) and drawn inline so it inherits
 * the midnight blue/violet glow without adding an asset request.
 */
export function CpuChipIllustration({ className }: CpuChipIllustrationProps) {
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, "");
  const auraId = `chip-aura-${prefix}`;
  const topId = `chip-top-${prefix}`;
  const leftId = `chip-left-${prefix}`;
  const rightId = `chip-right-${prefix}`;
  const dieId = `chip-die-${prefix}`;
  const traceId = `chip-trace-${prefix}`;

  const leftPins = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8].map((t) => ({
    x1: 62 + 78 * t,
    y1: 60 + 42 * t,
    x2: 62 + 78 * t - 10,
    y2: 60 + 42 * t,
  }));

  const rightPins = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8].map((t) => ({
    x1: 218 - 78 * t,
    y1: 60 + 42 * t,
    x2: 218 - 78 * t + 10,
    y2: 60 + 42 * t,
  }));

  return (
    <svg
      viewBox="0 0 280 160"
      className={cn("cpu-chip-illustration block h-auto w-full", className)}
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={auraId} cx="50%" cy="58%" r="58%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.42} />
          <stop offset="48%" stopColor="#6366f1" stopOpacity={0.18} />
          <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={topId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.58} />
          <stop offset="50%" stopColor="#4f46e5" stopOpacity={0.46} />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.42} />
        </linearGradient>
        <linearGradient id={leftId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1d4ed8" stopOpacity={0.82} />
          <stop offset="100%" stopColor="#172554" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id={rightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.82} />
          <stop offset="100%" stopColor="#2e1065" stopOpacity={0.9} />
        </linearGradient>
        <linearGradient id={dieId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f172a" stopOpacity={0.94} />
          <stop offset="55%" stopColor="#172554" stopOpacity={0.96} />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity={0.94} />
        </linearGradient>
        <linearGradient id={traceId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="55%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#a78bfa" />
        </linearGradient>
      </defs>

      <ellipse cx="140" cy="120" rx="116" ry="28" fill={`url(#${auraId})`} />

      {/* Glowing circuit traces behind the package */}
      <g
        stroke={`url(#${traceId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.68"
      >
        <path d="M10 60 H34 L48 74 H62" />
        <path d="M18 112 H46 L62 97" />
        <path d="M70 142 H104 L118 124" />
        <path d="M270 48 H242 L228 62 H218" />
        <path d="M266 104 H236 L224 92" />
        <path d="M206 140 H176 L162 126" />
        <path d="M30 30 H52 L64 42" strokeOpacity="0.55" />
        <path d="M250 136 H224 L210 122" strokeOpacity="0.55" />
      </g>
      <g fill="#7dd3fc">
        <circle cx="10" cy="60" r="2.2" />
        <circle cx="18" cy="112" r="2.2" fill="#a5b4fc" />
        <circle cx="70" cy="142" r="2.2" fill="#c4b5fd" />
        <circle cx="270" cy="48" r="2.2" fill="#c4b5fd" />
        <circle cx="266" cy="104" r="2.2" />
        <circle cx="206" cy="140" r="2.2" />
      </g>

      {/* Package pins */}
      <g
        stroke={`url(#${traceId})`}
        strokeWidth="1.9"
        strokeLinecap="round"
        opacity="0.88"
      >
        {leftPins.map((pin, index) => (
          <line key={`lp-${index}`} {...pin} />
        ))}
        {rightPins.map((pin, index) => (
          <line key={`rp-${index}`} {...pin} />
        ))}
      </g>

      {/* Isometric chip package */}
      <polygon
        points="62,60 140,102 140,118 62,76"
        fill={`url(#${leftId})`}
        stroke="#60a5fa"
        strokeOpacity="0.35"
        strokeWidth="0.9"
      />
      <polygon
        points="218,60 140,102 140,118 218,76"
        fill={`url(#${rightId})`}
        stroke="#a78bfa"
        strokeOpacity="0.38"
        strokeWidth="0.9"
      />
      <polygon
        points="140,18 218,60 140,102 62,60"
        fill={`url(#${topId})`}
        stroke="#bae6fd"
        strokeOpacity="0.62"
        strokeWidth="1.1"
      />

      {/* Inner heat spreader + die */}
      <polygon
        points="140,31 198,62 140,93 82,62"
        fill={`url(#${dieId})`}
        stroke="#93c5fd"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <polygon
        points="140,42 182,64 140,86 98,64"
        fill="none"
        stroke="#7dd3fc"
        strokeOpacity="0.38"
        strokeWidth="0.9"
      />
      <polygon
        points="140,53 163,65 140,77 117,65"
        fill="#38bdf8"
        fillOpacity="0.16"
        stroke="#bae6fd"
        strokeOpacity="0.58"
        strokeWidth="0.9"
      />

      {/* Tiny luminous nodes on the package */}
      <g fill="#e0f2fe">
        <circle cx="140" cy="19" r="1.5" opacity="0.85" />
        <circle cx="216.5" cy="60.5" r="1.3" opacity="0.65" />
        <circle cx="63.5" cy="60.5" r="1.3" opacity="0.65" />
      </g>
    </svg>
  );
}
