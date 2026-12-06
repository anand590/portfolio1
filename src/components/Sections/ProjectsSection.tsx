"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { ProjectVisual } from "../ProjectVisuals";
import { useAudio } from "@/context/AudioContext";

gsap.registerPlugin(ScrollTrigger);

export function ProjectsSection() {
  const { highlights, projects } = PORTFOLIO_DATA;
  const stageRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const { playClick, playHoverTick } = useAudio();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const trigger = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: "+=210%",
        pin: true,
        scrub: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const idx = Math.min(
            projects.length - 1,
            Math.floor(self.progress * projects.length)
          );
          setActiveIdx((prev) => (prev !== idx ? idx : prev));
        },
      });
      stRef.current = trigger;

      return () => {
        trigger.kill();
        stRef.current = null;
      };
    });

    return () => {
      mm.revert();
    };
  }, [projects.length]);

  const jumpToProject = (idx: number) => {
    playClick(640);
    setActiveIdx(idx);
    const st = stRef.current;
    if (st) {
      const targetProgress = (idx + 0.12) / projects.length;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  const activeProject = projects[activeIdx] ?? projects[0];

  return (
    <section id="projects" className="relative bg-[#021517] hairline-b">
      {/* Top Sub-section — HIGHLIGHTS & METRICS */}
      <div className="hairline-b">
        <div className="grid grid-cols-12 hairline-b">
          <div className="col-span-12 md:col-span-4 px-6 py-4 md:hairline-r hairline-b md:border-b-0 flex items-center">
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white tabular-nums">
              /03 RECOGNITIONS &amp; METRICS
            </span>
          </div>
          <div className="col-span-12 md:col-span-8 px-6 py-4 flex items-center justify-between">
            <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/58">
              VERIFIED ACADEMIC, HACKATHON &amp; INDUSTRY MILESTONES
            </span>
            <span className="hidden sm:inline font-mono text-[11px] tracking-[0.14em] uppercase text-white/58 tabular-nums">
              04 RECORDS
            </span>
          </div>
        </div>

        <div className="divide-y divide-white/12">
          {highlights.map((item, index) => (
            <div
              key={item.label}
              className="grid grid-cols-12 items-center px-6 py-4 md:py-5 hover:bg-[#20454c]/25 transition-colors duration-200"
            >
              <span className="col-span-2 md:col-span-1 font-mono text-[11px] text-white/45 tabular-nums">
                0{index + 1}
              </span>
              <span className="col-span-10 md:col-span-7 text-[15px] md:text-[18px] font-medium tracking-[-0.01em] text-white">
                {item.label}
              </span>
              <span className="col-span-10 col-start-3 md:col-span-4 md:col-start-auto font-mono text-[12px] md:text-[13px] tracking-[0.08em] uppercase text-white/78 md:text-right mt-1 md:mt-0 tabular-nums">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sub-section — STACKED FULL-SCREEN PROJECT PANELS (Desktop pinned) */}
      <div className="hidden md:block">
        <div
          ref={stageRef}
          className="relative h-screen pt-[52px] flex flex-col justify-between bg-[#021517] overflow-hidden"
        >
          {/* Live Metadata HUD Bar */}
          <div className="grid grid-cols-12 hairline-b shrink-0 bg-[#021517]">
            <div className="col-span-3 px-6 py-3.5 hairline-r">
              <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                YEAR
              </div>
              <div className="font-mono text-[12px] tracking-[0.1em] uppercase text-white tabular-nums">
                {activeProject.year}
              </div>
            </div>
            <div className="col-span-4 px-6 py-3.5 hairline-r">
              <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                CONTEXT
              </div>
              <div className="font-mono text-[12px] tracking-[0.1em] uppercase text-white truncate">
                {activeProject.context}
              </div>
            </div>
            <div className="col-span-3 px-6 py-3.5 hairline-r">
              <div className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/45 mb-0.5">
                STACK
              </div>
              <div className="font-mono text-[11px] tracking-[0.06em] uppercase text-white/75 truncate">
                {activeProject.stack.slice(0, 3).join(" · ")}
              </div>
            </div>
            <div className="col-span-2 flex items-stretch">
              <a
                href={activeProject.ctaHref}
                target="_blank"
                rel="noreferrer"
                onClick={() => playClick(720)}
                className="w-full px-4 flex flex-col justify-center hover:bg-white hover:text-[#021517] transition-colors group"
              >
                <span className="font-mono text-[9px] tracking-[0.16em] uppercase text-white/45 group-hover:text-[#021517]/65 mb-0.5">
                  ACTION
                </span>
                <span className="font-mono text-[11px] tracking-[0.12em] uppercase">
                  {activeProject.ctaLabel}
                </span>
              </a>
            </div>
          </div>

          {/* Active Case Study Main Grid */}
          <div className="flex-1 min-h-0 grid grid-cols-12">
            {/* Left Copy & Stack Matrix */}
            <div className="col-span-5 hairline-r p-8 lg:p-10 flex flex-col justify-between overflow-hidden">
              <div>
                <div className="font-mono text-[11px] tracking-[0.16em] uppercase text-white/58 mb-4 tabular-nums">
                  SELECTED PROJECT // {activeProject.index} — 03
                </div>
                <h3 className="font-sans text-3xl lg:text-4xl font-semibold tracking-[-0.025em] leading-[1.06] text-white mb-6">
                  {activeProject.title}
                </h3>
                <p className="text-[15px] leading-[1.65] text-white/82 max-w-md">
                  {activeProject.summary}
                </p>
              </div>

              <div>
                <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-white/45 mb-3">
                  TECHNOLOGY MATRIX
                </div>
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {activeProject.stack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 hairline-all font-mono text-[10px] tracking-[0.08em] uppercase text-white/85 bg-[#20454c]/20"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
                <a
                  href={activeProject.ctaHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => playClick(750)}
                  className="inline-flex items-center gap-3 px-5 py-3 hairline-all font-mono text-[11px] tracking-[0.14em] uppercase text-white hover:bg-white hover:text-[#021517] transition-colors"
                >
                  {activeProject.ctaLabel}
                </a>
              </div>
            </div>

            {/* Right Procedural Visual Frame */}
            <div className="col-span-7 relative bg-[#021517] overflow-hidden">
              <div className="absolute top-4 left-5 z-10 pointer-events-none font-mono text-[10px] tracking-[0.14em] uppercase text-white/58">
                {activeProject.telemetryLabel}
              </div>
              <ProjectVisual type={activeProject.visualType} />
            </div>
          </div>

          {/* Collapsing Bottom Thumbnail Strip */}
          <div className="grid grid-cols-3 hairline-t shrink-0 bg-[#021517]">
            {projects.map((proj, idx) => {
              const isCurrent = idx === activeIdx;
              const isCollapsed = idx < activeIdx;
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => jumpToProject(idx)}
                  onMouseEnter={playHoverTick}
                  className={`text-left px-5 py-3.5 transition-all duration-300 cursor-pointer flex items-center justify-between gap-3 ${
                    idx < projects.length - 1 ? "hairline-r" : ""
                  } ${
                    isCurrent
                      ? "bg-[#20454c]/45 text-white"
                      : isCollapsed
                      ? "bg-[#021517] text-white/42"
                      : "bg-[#021517] text-white/65 hover:text-white hover:bg-[#20454c]/20"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[10px] tracking-[0.14em] uppercase opacity-60 tabular-nums">
                      {proj.index} · {proj.year}
                    </div>
                    <div className="font-mono text-[11px] tracking-[0.1em] uppercase truncate mt-0.5">
                      {proj.shortTitle}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 h-5 transition-all duration-300 hairline-all flex items-center justify-center font-mono text-[9px] uppercase px-2 ${
                      isCurrent
                        ? "w-16 bg-white text-[#021517]"
                        : isCollapsed
                        ? "w-8 opacity-45"
                        : "w-12 opacity-70"
                    }`}
                  >
                    {isCurrent ? "ACTIVE" : isCollapsed ? "DONE" : "NEXT"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Stacked Full Case Studies (zero horizontal overflow, smooth touch flow) */}
      <div className="md:hidden divide-y divide-white/12">
        {projects.map((proj) => (
          <article key={proj.id} className="flex flex-col bg-[#021517]">
            <div className="px-4 py-3 hairline-b flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-white/58">
              <span>
                {proj.index} {"//"} {proj.year}
              </span>
              <span>{proj.context}</span>
            </div>
            <div className="h-[260px] relative hairline-b">
              <ProjectVisual type={proj.visualType} />
            </div>
            <div className="p-5 space-y-4">
              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-white">
                {proj.title}
              </h3>
              <p className="text-[14px] leading-relaxed text-white/80">
                {proj.summary}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {proj.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 hairline-all font-mono text-[10px] uppercase text-white/80"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <a
                href={proj.ctaHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center px-4 py-2.5 hairline-all font-mono text-[11px] tracking-[0.14em] uppercase text-white hover:bg-white hover:text-[#021517] transition-colors"
              >
                {proj.ctaLabel}
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
