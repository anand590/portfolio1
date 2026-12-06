"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AudioProvider } from "@/context/AudioContext";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { PersistentHeader } from "./PersistentHeader";
import { VeyraModal } from "./VeyraModal";
import { HeroSection } from "./Sections/HeroSection";
import { AboutSection } from "./Sections/AboutSection";
import { ProjectsSection } from "./Sections/ProjectsSection";
import { CapabilitiesSection } from "./Sections/CapabilitiesSection";
import { CredentialsSection } from "./Sections/CredentialsSection";
import { ContactFooter } from "./Sections/ContactFooter";

gsap.registerPlugin(ScrollTrigger);

export function PortfolioApp() {
  const [isVeyraOpen, setIsVeyraOpen] = useState(false);
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !mainRef.current) return;

    const ctx = gsap.context(() => {
      const revealBlocks = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      revealBlocks.forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <AudioProvider>
      <SmoothScrollProvider>
        {/* Subtle high-frequency paper grain overlay */}
        <div className="paper-grain-overlay" aria-hidden="true" />

        <div
          ref={mainRef}
          className="relative min-h-screen bg-[#021517] text-white"
        >
          <PersistentHeader />

          <main>
            <HeroSection onOpenVeyraModal={() => setIsVeyraOpen(true)} />
            <div data-reveal>
              <AboutSection onOpenVeyraModal={() => setIsVeyraOpen(true)} />
            </div>
            <ProjectsSection />
            <div data-reveal>
              <CapabilitiesSection />
            </div>
            <div data-reveal>
              <CredentialsSection />
            </div>
          </main>

          <ContactFooter />
        </div>

        <VeyraModal
          isOpen={isVeyraOpen}
          onClose={() => setIsVeyraOpen(false)}
        />
      </SmoothScrollProvider>
    </AudioProvider>
  );
}
