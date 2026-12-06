"use client";

import React from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { VeyraPointCloud } from "../VeyraPointCloud";
import { MarqueeBadge } from "../MarqueeBadge";
import { useAudio } from "@/context/AudioContext";

interface AboutSectionProps {
  onOpenVeyraModal: () => void;
}

export function AboutSection({ onOpenVeyraModal }: AboutSectionProps) {
  const { playClick } = useAudio();
  const { about } = PORTFOLIO_DATA;

  return (
    <section id="about" className="relative hairline-b bg-[#021517]">
      <div className="grid grid-cols-12">
        {/* Left Column: Editorial Bio & Metadata */}
        <div className="col-span-12 lg:col-span-6 lg:hairline-r flex flex-col justify-between">
          <div className="p-6 md:p-10 lg:p-12 hairline-b">
            <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/58 mb-6 tabular-nums">
              {about.label}
            </div>
            <h2 className="font-sans text-3xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.025em] leading-[1.02] text-white mb-8">
              {about.headline}
            </h2>
            <p className="text-[15px] md:text-[16px] leading-[1.65] text-white/85 max-w-xl">
              {about.bio}
            </p>
          </div>

          {/* Hairline Metadata Grid */}
          <div className="grid grid-cols-1 divide-y divide-white/12">
            {about.meta.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-12 px-6 md:px-10 lg:px-12 py-4 items-baseline gap-3"
              >
                <span className="col-span-12 sm:col-span-4 font-mono text-[10px] tracking-[0.16em] uppercase text-white/58">
                  {item.label}
                </span>
                <span className="col-span-12 sm:col-span-8 text-[14px] text-white font-medium">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Featured Engine Interactive 3D Point Cloud */}
        <div className="col-span-12 lg:col-span-6 flex flex-col hairline-t lg:border-t-0">
          <div className="px-6 py-4 hairline-b flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white">
              {about.featuredLabel}
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/58">
              LIVE WEBGL POINT CLOUD
            </span>
          </div>

          <div className="relative flex-1 min-h-[380px] md:min-h-[480px] bg-[#021517]">
            <VeyraPointCloud interactive={false} pointDensity={10500} />

            {/* Telemetry crosshair overlay */}
            <div className="pointer-events-none absolute top-4 left-6 font-mono text-[10px] tracking-[0.15em] uppercase text-white/58">
              VEYRA // DEPTH RECONSTRUCTION CORE
            </div>

            <div className="pointer-events-none absolute bottom-5 left-6 font-mono text-[10px] tracking-[0.15em] uppercase text-white/58 max-w-[230px]">
              RAW VIDEO → DEPTH ESTIMATION → DENSE 3D MESH
            </div>

            <div className="absolute bottom-5 right-5 z-10">
              <MarqueeBadge
                text="• Explore VEYRA 3D • Explore VEYRA 3D "
                size={116}
                onClick={() => {
                  playClick(740);
                  onOpenVeyraModal();
                }}
                ariaLabel="Explore VEYRA 3D Interactive Demo"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
