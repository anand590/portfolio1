"use client";

import React from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { HeroInkCanvas } from "../HeroInkCanvas";
import { MarqueeBadge } from "../MarqueeBadge";
import { VeyraPointCloud } from "../VeyraPointCloud";
import { useSmoothScroll } from "../SmoothScrollProvider";
import { useAudio } from "@/context/AudioContext";

interface HeroSectionProps {
  onOpenVeyraModal: () => void;
}

export function HeroSection({ onOpenVeyraModal }: HeroSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const { playClick } = useAudio();

  return (
    <section
      id="intro"
      className="relative min-h-[100svh] pt-[52px] flex flex-col justify-between hairline-b bg-[#021517]"
    >
      {/* Top Hairline Index & Subtitle Band */}
      <div className="grid grid-cols-12 hairline-b">
        <div className="col-span-12 md:col-span-3 px-4 md:px-6 py-4 md:hairline-r hairline-b md:border-b-0 flex items-center">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white tabular-nums">
            {PORTFOLIO_DATA.identity.heroIndex}
          </span>
        </div>
        <div className="col-span-12 md:col-span-9 px-4 md:px-6 py-4 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] md:text-[12px] tracking-[0.1em] uppercase text-white/58 max-w-3xl leading-relaxed">
            {PORTFOLIO_DATA.identity.heroSubtitle}
          </p>
          <span className="hidden lg:inline font-mono text-[10px] tracking-[0.16em] uppercase text-white/58 tabular-nums shrink-0">
            SIH 2025 — 2026
          </span>
        </div>
      </div>

      {/* Monumental WebGL Interactive Wordmark */}
      <div className="relative flex-1 min-h-[240px] md:min-h-[340px] flex items-center justify-center px-2 md:px-4 py-6 hairline-b">
        <div className="w-full h-[210px] sm:h-[260px] md:h-[330px] lg:h-[390px]">
          <HeroInkCanvas />
        </div>
        <div className="pointer-events-none absolute bottom-3 left-4 md:left-6 font-mono text-[10px] tracking-[0.16em] uppercase text-white/45">
          MOVE CURSOR TO ERODE INK · HEALS IN 1.8S
        </div>
      </div>

      {/* Bottom Peeking /02 Preview Band + Scroll Utility Cell */}
      <div className="grid grid-cols-12 items-stretch min-h-[140px] md:min-h-[168px]">
        {/* Left empty architectural grid cell */}
        <div className="hidden md:flex md:col-span-4 px-6 py-4 hairline-r flex-col justify-between">
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/58">
            PORTFOLIO ARCHIVE · EDITION 2026
          </span>
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/40">
            PUDUCHERRY / COIMBATORE, IN
          </span>
        </div>

        {/* Center peeking /02 VEYRA preview box + circular rotating marquee */}
        <div className="col-span-9 md:col-span-5 relative hairline-r overflow-hidden bg-[#021517]">
          <div className="absolute top-3 left-4 z-10 pointer-events-none">
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/75">
              /02 PREVIEW — VEYRA 3D ENGINE
            </span>
          </div>
          <div className="w-full h-full min-h-[140px] md:min-h-[168px] opacity-85">
            <VeyraPointCloud interactive={false} pointDensity={4200} />
          </div>
          <div className="absolute bottom-3 right-3 z-20">
            <MarqueeBadge
              text="• View 3D Demo • View 3D Demo "
              size={96}
              onClick={() => {
                playClick(720);
                onOpenVeyraModal();
              }}
              ariaLabel="Open VEYRA interactive 3D spatial reconstruction demo"
            />
          </div>
        </div>

        {/* Bottom-Right Utility Cell: (SCROLL) ↓ */}
        <div className="col-span-3 flex items-stretch">
          <button
            type="button"
            onClick={() => {
              playClick(560);
              scrollTo("#about");
            }}
            className="w-full px-3 md:px-6 py-4 flex items-end justify-end font-mono text-[11px] tracking-[0.16em] uppercase text-white/80 hover:text-white hover:bg-[#20454c]/35 transition-colors cursor-pointer"
          >
            (SCROLL) ↓
          </button>
        </div>
      </div>
    </section>
  );
}
