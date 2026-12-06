"use client";

import React from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";

export function CredentialsSection() {
  const { credentials } = PORTFOLIO_DATA;

  return (
    <section id="credentials" className="relative hairline-b bg-[#021517]">
      {/* Section Header */}
      <div className="grid grid-cols-12 hairline-b">
        <div className="col-span-12 md:col-span-4 px-6 py-5 md:hairline-r hairline-b md:border-b-0 flex items-center">
          <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-white tabular-nums">
            {credentials.label}
          </span>
        </div>
        <div className="col-span-12 md:col-span-8 px-6 py-5 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-white/58">
            EXPERIENCE, ACADEMIC STANDING &amp; VERIFIED CERTIFICATIONS
          </span>
          <span className="hidden sm:inline font-mono text-[10px] tracking-[0.16em] uppercase text-white/58">
            ROSTER ARCHIVE
          </span>
        </div>
      </div>

      {/* 3-Column Swiss Editorial Roster */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Column 1: EXPERIENCE */}
        <div className="lg:col-span-4 lg:hairline-r hairline-b lg:border-b-0 flex flex-col">
          <div className="px-6 py-4 hairline-b bg-[#20454c]/18">
            <h3 className="font-mono text-[11px] tracking-[0.16em] uppercase text-white">
              EXPERIENCE
            </h3>
          </div>
          <div className="p-6 md:p-8 flex-1 space-y-6">
            {credentials.experience.map((exp) => (
              <article key={exp.organization} className="space-y-4">
                <div className="space-y-1">
                  <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/58 tabular-nums">
                    {exp.period}
                  </div>
                  <h4 className="text-xl font-semibold tracking-[-0.015em] text-white">
                    {exp.organization}
                  </h4>
                  <div className="font-mono text-[11px] tracking-[0.1em] uppercase text-white/85">
                    {exp.role}
                  </div>
                </div>
                <p className="text-[14px] leading-[1.65] text-white/75">
                  {exp.summary}
                </p>
                <div className="pt-2">
                  <span className="inline-block px-3 py-1 hairline-all font-mono text-[10px] tracking-[0.12em] uppercase text-white bg-[#20454c]/30">
                    CERTIFICATE OF APPRECIATION
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Column 2: EDUCATION */}
        <div className="lg:col-span-4 lg:hairline-r hairline-b lg:border-b-0 flex flex-col">
          <div className="px-6 py-4 hairline-b bg-[#20454c]/18">
            <h3 className="font-mono text-[11px] tracking-[0.16em] uppercase text-white">
              EDUCATION
            </h3>
          </div>
          <div className="divide-y divide-white/12 flex-1">
            {credentials.education.map((edu) => (
              <article key={edu.degree} className="p-6 space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.14em] uppercase text-white/58 tabular-nums">
                  <span>{edu.period}</span>
                  <span>{edu.location}</span>
                </div>
                <h4 className="text-[16px] font-semibold tracking-[-0.01em] text-white leading-snug">
                  {edu.institution}
                </h4>
                <div className="text-[14px] text-white/82">{edu.degree}</div>
                <div className="font-mono text-[11px] tracking-[0.08em] uppercase text-white/75 pt-1 tabular-nums">
                  {edu.metric}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Column 3: CERTIFICATIONS */}
        <div className="lg:col-span-4 flex flex-col">
          <div className="px-6 py-4 hairline-b bg-[#20454c]/18">
            <h3 className="font-mono text-[11px] tracking-[0.16em] uppercase text-white">
              CERTIFICATIONS
            </h3>
          </div>
          <div className="divide-y divide-white/12 flex-1">
            {credentials.certifications.map((cert, index) => (
              <div
                key={cert.title}
                className="p-6 flex items-start justify-between gap-4 hover:bg-[#20454c]/20 transition-colors"
              >
                <div className="space-y-1.5">
                  <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/45 tabular-nums">
                    CERT — 0{index + 1}
                  </span>
                  <div className="text-[15px] font-medium text-white leading-snug">
                    {cert.title}
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 hairline-all font-mono text-[10px] tracking-[0.14em] uppercase text-white/85 tabular-nums">
                  {cert.issuer}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
