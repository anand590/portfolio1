"use client";

import React from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useAudio } from "@/context/AudioContext";
import { useSmoothScroll } from "./SmoothScrollProvider";

export function PersistentHeader() {
  const { isMuted, toggleMute, playClick, playHoverTick } = useAudio();
  const { scrollTo } = useSmoothScroll();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#021517]/92 backdrop-blur-xs hairline-b">
      <div className="grid grid-cols-12 items-stretch min-h-[52px]">
        {/* Left cell */}
        <div className="col-span-6 md:col-span-5 flex items-center px-4 md:px-6 hairline-r">
          <button
            type="button"
            onClick={() => {
              playClick(540);
              scrollTo(0);
            }}
            className="text-left font-mono text-[10px] md:text-[11px] tracking-[0.14em] uppercase text-white hover:text-white/80 transition-colors cursor-pointer truncate"
          >
            {PORTFOLIO_DATA.identity.headerRole}
          </button>
        </div>

        {/* Center cell: [ UNMUTE ] */}
        <div className="col-span-3 md:col-span-4 flex items-center justify-center px-2 md:px-4 hairline-r">
          <button
            type="button"
            onClick={toggleMute}
            onMouseEnter={playHoverTick}
            aria-pressed={!isMuted}
            className="font-mono text-[10px] md:text-[11px] tracking-[0.16em] uppercase text-white/75 hover:text-white transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{isMuted ? "[ UNMUTE ]" : "[ MUTE ]"}</span>
            {!isMuted && (
              <span
                className="inline-block w-1.5 h-1.5 bg-white animate-pulse"
                aria-hidden="true"
              />
            )}
          </button>
        </div>

        {/* Right cell (boxed by 1px hairline): GET IN TOUCH */}
        <div className="col-span-3 flex items-stretch justify-end">
          <button
            type="button"
            onClick={() => {
              playClick(760);
              scrollTo("#contact");
            }}
            onMouseEnter={playHoverTick}
            className="group w-full h-full px-3 md:px-6 flex items-center justify-center font-mono text-[10px] md:text-[11px] tracking-[0.16em] uppercase text-white hover:bg-white hover:text-[#021517] transition-colors duration-200 cursor-pointer"
          >
            <span className="roll-link">
              <span className="roll-link-inner">
                <span>GET IN TOUCH</span>
                <span aria-hidden="true">GET IN TOUCH</span>
              </span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
