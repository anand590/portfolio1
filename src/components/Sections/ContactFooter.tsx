"use client";

import React, { useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { useSmoothScroll } from "../SmoothScrollProvider";
import { useAudio } from "@/context/AudioContext";

export function ContactFooter() {
  const { contact } = PORTFOLIO_DATA;
  const { scrollTo } = useSmoothScroll();
  const { playClick, playHoverTick } = useAudio();
  const [toast, setToast] = useState<string | null>(null);

  const handleCopy = async (label: string, value: string) => {
    playClick(760);
    try {
      await navigator.clipboard.writeText(value);
      setToast(`${label} COPIED: ${value}`);
      window.setTimeout(() => {
        setToast((prev) =>
          prev === `${label} COPIED: ${value}` ? null : prev
        );
      }, 2400);
    } catch {
      setToast(`${label}: ${value}`);
    }
  };

  return (
    <footer id="contact" className="relative bg-[#021517]">
      {/* Copy confirmation toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-[#021517] hairline-all font-mono text-[11px] tracking-[0.14em] uppercase text-white"
        >
          {toast}
        </div>
      )}

      {/* /06 Header */}
      <div className="grid grid-cols-12 hairline-b">
        <div className="col-span-12 md:col-span-4 px-6 py-5 md:hairline-r hairline-b md:border-b-0 flex items-center">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white tabular-nums">
            {contact.label}
          </span>
        </div>
        <div className="col-span-12 md:col-span-8 px-6 py-5 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/58">
            DIRECT CHANNELS · CLICK ANY LINE TO COPY
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.16em] uppercase text-white/58">
            AVAILABLE FOR R&amp;D &amp; FULL-STACK ROLES
          </span>
        </div>
      </div>

      {/* Monumental Closing Prompt + Direct Interactive Contact Block */}
      <div className="grid grid-cols-12 hairline-b">
        <div className="col-span-12 lg:col-span-7 p-6 md:p-12 lg:hairline-r hairline-b lg:border-b-0 flex flex-col justify-between">
          <h2 className="font-sans text-3xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.03em] leading-[1.02] text-white max-w-2xl">
            {contact.prompt}
          </h2>
          <div className="mt-10 font-mono text-[11px] tracking-[0.14em] uppercase text-white/58">
            RESPONSE TIME · &lt; 24 HOURS
          </div>
        </div>

        <div className="col-span-12 lg:col-span-5 divide-y divide-white/12 flex flex-col justify-center">
          {contact.items.map((item) => (
            <div
              key={item.prefix}
              className="flex items-stretch justify-between group hover:bg-[#20454c]/25 transition-colors"
            >
              <button
                type="button"
                onClick={() => void handleCopy(item.label, item.value)}
                onMouseEnter={playHoverTick}
                className="flex-1 text-left px-6 md:px-8 py-6 flex items-center gap-4 cursor-pointer min-w-0"
              >
                <span className="font-mono text-[12px] tracking-[0.16em] text-white/58 shrink-0">
                  {item.prefix}
                </span>
                <span className="roll-link max-w-full text-[16px] md:text-[20px] font-medium text-white">
                  <span className="roll-link-inner">
                    <span className="truncate">{item.value}</span>
                    <span className="truncate" aria-hidden="true">{item.value}</span>
                  </span>
                </span>
              </button>

              {item.href ? (
                <a
                  href={item.href}
                  onClick={() => playClick(660)}
                  className="px-5 hairline-l flex items-center font-mono text-[10px] tracking-[0.14em] uppercase text-white/75 hover:bg-white hover:text-[#021517] transition-colors shrink-0"
                  aria-label={`Open ${item.label}`}
                >
                  OPEN ↗
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCopy(item.label, item.value)}
                  className="px-5 hairline-l flex items-center font-mono text-[10px] tracking-[0.14em] uppercase text-white/65 hover:bg-white hover:text-[#021517] transition-colors shrink-0 cursor-pointer"
                >
                  COPY
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Hairline Footer */}
      <div className="grid grid-cols-12 items-stretch text-[11px] font-mono tracking-[0.12em] uppercase">
        {/* Anchor Nav */}
        <nav
          aria-label="Footer anchor navigation"
          className="col-span-12 lg:col-span-5 px-6 py-4 lg:hairline-r hairline-b lg:border-b-0 flex flex-wrap items-center gap-x-5 gap-y-2"
        >
          {contact.anchors.map((anchor) => (
            <button
              key={anchor.target}
              type="button"
              onClick={() => {
                playClick(580);
                scrollTo(anchor.target);
              }}
              className="text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              {anchor.label}
            </button>
          ))}
        </nav>

        {/* External Links */}
        <div className="col-span-12 sm:col-span-7 lg:col-span-4 px-6 py-4 sm:hairline-r hairline-b lg:border-b-0 flex flex-wrap items-center gap-x-6 gap-y-2">
          {contact.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="text-white/80 hover:text-white transition-colors"
            >
              {social.label} <span className="text-white/45">({social.sub})</span> ↗
            </a>
          ))}
        </div>

        {/* Copyright & BACK TO TOP ↑ */}
        <div className="col-span-12 sm:col-span-5 lg:col-span-3 flex items-stretch justify-between">
          <div className="px-6 py-4 flex items-center text-white/58 hairline-r">
            {contact.copyright}
          </div>
          <button
            type="button"
            onClick={() => {
              playClick(820);
              scrollTo(0);
            }}
            className="flex-1 px-4 py-4 flex items-center justify-center text-white hover:bg-white hover:text-[#021517] transition-colors cursor-pointer whitespace-nowrap"
          >
            BACK TO TOP ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
