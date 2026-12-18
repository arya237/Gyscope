import { useId } from "react";

import { cn } from "@/lib/utils";

/**
 * Gyscope mark: a scope reticle inside a midnight glass tile, drawn in
 * cyan/indigo. Rendered as inline SVG so it stays crisp at every sidebar width.
 */
export function GyscopeLogo({ className }: { className?: string }) {
  const gradientId = `gs-logo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-brand-cyan/30 bg-[linear-gradient(145deg,rgba(34,211,238,0.22),rgba(10,18,36,0.88)_46%,rgba(129,140,248,0.3))] shadow-[inset_0_1px_0_rgba(225,245,255,0.22),inset_0_-1px_0_rgba(255,255,255,0.05),0_0_24px_-8px_rgba(34,211,238,0.75)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_0%,rgba(255,255,255,0.2),transparent_55%)]"
      />
      <svg
        viewBox="0 0 24 24"
        className="relative size-[19px]"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="5"
            y1="5"
            x2="19"
            y2="19"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#67E8F9" />
            <stop offset="0.52" stopColor="#22D3EE" />
            <stop offset="1" stopColor="#818CF8" />
          </linearGradient>
        </defs>
        <circle
          cx="12"
          cy="12"
          r="6.25"
          stroke={`url(#${gradientId})`}
          strokeWidth="1.65"
        />
        <circle
          cx="12"
          cy="12"
          r="3.15"
          stroke="#A5F3FC"
          strokeOpacity="0.32"
          strokeWidth="0.9"
        />
        <path
          d="M12 2.4V5.4M12 18.6V21.6M2.4 12H5.4M18.6 12H21.6"
          stroke="#A5F3FC"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <circle cx="12" cy="12" r="1.65" fill="#67E8F9" />
      </svg>
    </span>
  );
}
