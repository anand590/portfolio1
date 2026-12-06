"use client";

import React, { useEffect, useRef, useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useAudio } from "@/context/AudioContext";

function TurbulenceField({ activeSeed }: { activeSeed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const seedRef = useRef(activeSeed);

  useEffect(() => {
    seedRef.current = activeSeed;
  }, [activeSeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let currentSeed = seedRef.current;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const t = now * 0.0007;
      currentSeed += (seedRef.current - currentSeed) * 0.06;

      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(32, 69, 76, 0.35)";
      ctx.lineWidth = 1;

      const lines = 14;
      for (let i = 0; i < lines; i++) {
        const baseY = (h / (lines + 1)) * (i + 1);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const wave =
            Math.sin(x * 0.004 * currentSeed + t + i * 0.45) * 18 +
            Math.cos(x * 0.008 - t * 1.2 + currentSeed) * 8;
          if (x === 0) ctx.moveTo(x, baseY + wave);
          else ctx.lineTo(x, baseY + wave);
        }
        ctx.stroke();
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
      aria-hidden="true"
    />
  );
}

export function CapabilitiesSection() {
  const { capabilities } = PORTFOLIO_DATA;
  const [openIndex, setOpenIndex] = useState<number>(0);
  const { playClick, playHoverTick } = useAudio();

  const activeSeed =
    capabilities.rows[openIndex]?.turbulenceSeed ??
    capabilities.rows[0].turbulenceSeed;

  return (
    <section
      id="capabilities"
      className="relative hairline-b bg-[#021517] overflow-hidden"
    >
      {/* Subtle reactive wave turbulence background */}
      <TurbulenceField activeSeed={activeSeed} />

      {/* Section Header */}
      <div className="relative z-10 grid grid-cols-12 hairline-b bg-[#021517]/75">
        <div className="col-span-12 md:col-span-4 px-6 py-5 md:hairline-r hairline-b md:border-b-0 flex items-center">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white tabular-nums">
            {capabilities.label}
          </span>
        </div>
        <div className="col-span-12 md:col-span-8 px-6 py-5 flex items-center justify-between gap-4">
          <h2 className="font-sans text-xl md:text-2xl font-medium tracking-[-0.02em] text-white">
            {capabilities.headline}
          </h2>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.16em] uppercase text-white/58 shrink-0">
            HOVER OR SELECT LAYER
          </span>
        </div>
      </div>

      {/* Interactive Oversized Typographic Rows */}
      <div className="relative z-10 divide-y divide-white/12">
        {capabilities.rows.map((row, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={row.index}
              onMouseEnter={() => {
                playHoverTick();
                setOpenIndex(idx);
              }}
              className={`transition-colors duration-300 ${
                isOpen ? "bg-[#20454c]/25" : "bg-[#021517]/65"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  playClick(580 + idx * 55);
                  setOpenIndex(isOpen ? -1 : idx);
                }}
                aria-expanded={isOpen}
                className="w-full text-left grid grid-cols-12 items-center px-6 py-6 md:py-8 cursor-pointer group"
              >
                <span className="col-span-2 md:col-span-1 font-mono text-[12px] tracking-[0.14em] text-white/58 tabular-nums">
                  {row.index}
                </span>

                <span className="col-span-8 md:col-span-7 font-sans text-2xl sm:text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-white group-hover:translate-x-2 transition-transform duration-300">
                  {row.title}
                </span>

                <span className="hidden md:block md:col-span-3 font-mono text-[10px] tracking-[0.14em] uppercase text-white/58">
                  {row.subtitle}
                </span>

                <span className="col-span-2 md:col-span-1 flex justify-end font-mono text-[14px] text-white/80">
                  {isOpen ? "[ − ]" : "[ + ]"}
                </span>
              </button>

              {/* Hairline Expandable Drawer */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-12 hairline-t bg-[#021517]/80">
                    <div className="col-span-12 md:col-span-5 md:col-start-2 px-6 py-5 md:hairline-r hairline-b md:border-b-0">
                      <p className="text-[14px] leading-relaxed text-white/78">
                        {row.description}
                      </p>
                    </div>
                    <div className="col-span-12 md:col-span-6 px-6 py-5 flex flex-wrap items-center gap-2">
                      {row.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1.5 hairline-all font-mono text-[11px] tracking-[0.08em] uppercase text-white bg-[#021517] hover:bg-white hover:text-[#021517] transition-colors duration-200"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
