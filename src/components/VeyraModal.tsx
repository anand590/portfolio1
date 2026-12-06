"use client";

import React, { useEffect, useState } from "react";
import { VeyraPointCloud } from "./VeyraPointCloud";
import { useAudio } from "@/context/AudioContext";

interface VeyraModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VeyraModal({ isOpen, onClose }: VeyraModalProps) {
  if (!isOpen) return null;
  return <VeyraModalContent onClose={onClose} />;
}

function VeyraModalContent({ onClose }: { onClose: () => void }) {
  const [elapsed, setElapsed] = useState(0);
  const [wireframe, setWireframe] = useState(false);
  const { playClick } = useAudio();

  useEffect(() => {
    const interval = window.setInterval(() => {
      setElapsed((prev) => prev + 1);
    }, 1000);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const mins = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const secs = String(elapsed % 60).padStart(2, "0");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VEYRA 3D Spatial Reconstruction Interactive Demo"
      className="fixed inset-0 z-[70] bg-[#021517] text-white flex flex-col"
    >
      {/* Top HUD bar */}
      <div className="grid grid-cols-12 items-stretch min-h-[52px] hairline-b">
        <div className="col-span-5 md:col-span-4 flex items-center px-4 md:px-6 hairline-r font-mono text-[11px] tracking-[0.14em] uppercase">
          VEYRA // SPATIAL RECONSTRUCTION DEMO
        </div>
        <div className="col-span-4 md:col-span-5 flex items-center justify-between px-4 md:px-6 hairline-r font-mono text-[11px] tracking-[0.14em] tabular-nums text-white/58">
          <span>REC · {mins}:{secs}</span>
          <span className="hidden sm:inline">DRAG TO ORBIT · 14,000 VOXEL POINTS</span>
        </div>
        <div className="col-span-3 flex items-stretch">
          <button
            type="button"
            onClick={() => {
              playClick(460);
              onClose();
            }}
            className="w-full px-3 md:px-6 flex items-center justify-center font-mono text-[11px] tracking-[0.16em] uppercase hover:bg-white hover:text-[#021517] transition-colors cursor-pointer"
          >
            Back to site
          </button>
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative flex-1 min-h-0">
        <VeyraPointCloud
          interactive={true}
          wireframeMode={wireframe}
          pointDensity={14000}
        />

        {/* Corner crosshair HUD markers */}
        <div className="pointer-events-none absolute top-5 left-5 font-mono text-[10px] tracking-[0.16em] uppercase text-white/58 space-y-1">
          <div>ENGINE: PYTORCH + OPENCV + DEPTH ESTIMATION</div>
          <div>EVENT: SMART INDIA HACKATHON 2025 — 2026</div>
        </div>

        <div className="absolute bottom-6 left-5 right-5 flex flex-wrap items-center justify-between gap-4 pointer-events-none">
          <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/58">
            PIPELINE: MONOCULAR VIDEO → DEPTH MAP → DENSE POINT CLOUD
          </div>

          <div className="flex items-center gap-0 pointer-events-auto hairline-all bg-[#021517]/90">
            <button
              type="button"
              onClick={() => {
                playClick(620);
                setWireframe((w) => !w);
              }}
              className="px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase hairline-r hover:bg-[#20454c] transition-colors cursor-pointer"
            >
              {wireframe ? "MESH: ON" : "MESH: OFF"}
            </button>
            <a
              href="https://github.com/anand590"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 font-mono text-[10px] tracking-[0.14em] uppercase hover:bg-white hover:text-[#021517] transition-colors"
            >
              GITHUB ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
