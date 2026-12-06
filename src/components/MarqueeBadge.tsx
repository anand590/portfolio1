"use client";

import React, { useId } from "react";

interface MarqueeBadgeProps {
  text: string;
  onClick?: () => void;
  size?: number;
  className?: string;
  ariaLabel?: string;
}

export function MarqueeBadge({
  text,
  onClick,
  size = 112,
  className = "",
  ariaLabel,
}: MarqueeBadgeProps) {
  const pathId = useId().replace(/:/g, "");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? text}
      style={{ width: size, height: size }}
      className={`group relative inline-flex items-center justify-center bg-[#021517]/85 backdrop-blur-xs border border-white/25 hover:border-white transition-colors duration-300 cursor-pointer ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full animate-marquee-spin"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <text
          fill="#ffffff"
          fontSize="8.6"
          fontFamily="var(--font-mono), monospace"
          letterSpacing="1.65"
          className="uppercase"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>

      {/* Center play / inspect crosshair */}
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="w-6 h-6 border border-white/40 group-hover:border-white group-hover:bg-white group-hover:text-[#021517] flex items-center justify-center transition-colors duration-300">
          <svg
            width="9"
            height="10"
            viewBox="0 0 9 10"
            fill="currentColor"
            aria-hidden="true"
          >
            <polygon points="1,0.5 8.5,5 1,9.5" />
          </svg>
        </span>
      </span>
    </button>
  );
}
