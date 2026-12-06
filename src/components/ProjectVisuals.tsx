"use client";

import React, { useEffect, useRef } from "react";
import { VeyraPointCloud } from "./VeyraPointCloud";

function HealthcareTelemetryCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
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

    const hospitals = [
      { x: 0.24, y: 0.34, label: "HOSP-01 · ICU READY" },
      { x: 0.72, y: 0.28, label: "HOSP-02 · TRAUMA" },
      { x: 0.56, y: 0.72, label: "HOSP-03 · TRIAGE" },
    ];

    const routePoints = [
      { x: 0.14, y: 0.76 },
      { x: 0.34, y: 0.76 },
      { x: 0.34, y: 0.52 },
      { x: 0.58, y: 0.52 },
      { x: 0.58, y: 0.28 },
      { x: 0.72, y: 0.28 },
    ];

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (!isVisible || document.hidden) return;

      const t = now * 0.001;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.fillStyle = "#021517";
      ctx.fillRect(0, 0, w, h);

      // Geospatial OSM urban street grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      const cols = 12;
      const rows = 8;
      for (let c = 1; c < cols; c++) {
        const x = (w / cols) * c;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        const y = (h / rows) * r;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Secondary diagonal arterial sectors
      ctx.strokeStyle = "rgba(32, 69, 76, 0.55)";
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.18);
      ctx.lineTo(w * 0.88, h * 0.86);
      ctx.moveTo(w * 0.18, h * 0.88);
      ctx.lineTo(w * 0.82, h * 0.14);
      ctx.stroke();

      // Ambulance dispatch polyline
      ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      routePoints.forEach((pt, idx) => {
        const px = pt.x * w;
        const py = pt.y * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Animated ambulance beacon along route
      const progress = (t * 0.16) % 1;
      const totalSegs = routePoints.length - 1;
      const scaled = progress * totalSegs;
      const segIdx = Math.min(Math.floor(scaled), totalSegs - 1);
      const segT = scaled - segIdx;
      const a = routePoints[segIdx];
      const b = routePoints[segIdx + 1];
      const ax = (a.x + (b.x - a.x) * segT) * w;
      const ay = (a.y + (b.y - a.y) * segT) * h;

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(ax - 4, ay - 4, 8, 8);
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      const pulse = ((t * 1.4) % 1) * 18;
      ctx.strokeRect(ax - 4 - pulse / 2, ay - 4 - pulse / 2, 8 + pulse, 8 + pulse);

      // Hospital hubs
      ctx.font = '10px "JetBrains Mono", monospace';
      hospitals.forEach((node, idx) => {
        const nx = node.x * w;
        const ny = node.y * h;
        const ring = 10 + Math.sin(t * 2.2 + idx) * 3;
        ctx.strokeStyle = "#20454c";
        ctx.strokeRect(nx - ring, ny - ring, ring * 2, ring * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(nx - 2.5, ny - 2.5, 5, 5);
        ctx.fillStyle = "rgba(255,255,255,0.68)";
        ctx.fillText(node.label, nx + 14, ny + 3);
      });

      // Bottom ECG / FHIR vitals strip
      const waveY = h - 42;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 20; x < w - 20; x += 2) {
        const phase = ((x + t * 110) % 120) / 120;
        let spike = 0;
        if (phase > 0.42 && phase < 0.47) spike = -6;
        else if (phase >= 0.47 && phase < 0.52) spike = 18;
        else if (phase >= 0.52 && phase < 0.57) spike = -12;
        const y = waveY + spike;
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.58)";
      ctx.fillText("AMB-04 ETA 04:12 · FHIR R4 TELEMETRY ACTIVE", 20, h - 16);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}

function KolamGenerativeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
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

      const t = now * 0.001;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) return;

      ctx.fillStyle = "#021517";
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const gridSpan = Math.min(w, h) * 0.56;
      const N = 7;
      const step = gridSpan / (N - 1);

      // Symmetry axes hairlines
      ctx.strokeStyle = "rgba(32, 69, 76, 0.7)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - gridSpan * 0.68, cy);
      ctx.lineTo(cx + gridSpan * 0.68, cy);
      ctx.moveTo(cx, cy - gridSpan * 0.68);
      ctx.lineTo(cx, cy + gridSpan * 0.68);
      ctx.stroke();

      // Pulli dot lattice (diamond + square hybrid)
      for (let i = 0; i < N; i++) {
        for (let j = 0; j < N; j++) {
          const dx = (i - (N - 1) / 2) * step;
          const dy = (j - (N - 1) / 2) * step;
          const manhattan = Math.abs(i - 3) + Math.abs(j - 3);
          if (manhattan <= 4) {
            ctx.fillStyle =
              manhattan === 0 ? "#ffffff" : "rgba(255, 255, 255, 0.75)";
            ctx.beginPath();
            ctx.arc(cx + dx, cy + dy, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Procedural Sikku Kolam continuous braided spline
      const drawProgress = (t * 0.22) % 1.35;
      const maxSteps = 260;
      const activeSteps = Math.min(
        maxSteps,
        Math.floor(Math.min(drawProgress, 1.0) * maxSteps)
      );

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.65;
      ctx.beginPath();
      for (let s = 0; s <= activeSteps; s++) {
        const theta = (s / maxSteps) * Math.PI * 2;
        const rBase = gridSpan * 0.44;
        const r =
          rBase *
          (0.68 +
            0.22 * Math.cos(4 * theta) +
            0.12 * Math.sin(8 * theta + t * 0.4));
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Secondary inner geometric lotus loop
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let s = 0; s <= 180; s++) {
        const theta = (s / 180) * Math.PI * 2;
        const r =
          gridSpan * 0.23 * (0.75 + 0.28 * Math.cos(4 * theta - Math.PI / 4));
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // CV recognition bounding reticle & scanline
      const boxSize = gridSpan * 1.12;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
      ctx.strokeRect(cx - boxSize / 2, cy - boxSize / 2, boxSize, boxSize);

      const scanY =
        cy - boxSize / 2 + ((Math.sin(t * 1.15) + 1) * 0.5) * boxSize;
      ctx.strokeStyle = "rgba(32, 69, 76, 0.9)";
      ctx.beginPath();
      ctx.moveTo(cx - boxSize / 2, scanY);
      ctx.lineTo(cx + boxSize / 2, scanY);
      ctx.stroke();

      ctx.fillStyle = "rgba(255, 255, 255, 0.58)";
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(
        "CLASS: SIKKU-KOLAM · SYMMETRY: D4 · CONFIDENCE: 98.4%",
        20,
        h - 16
      );
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full block" />;
}

export function ProjectVisual({
  type,
}: {
  type: "veyra" | "healthcare" | "kolam";
}) {
  if (type === "veyra") {
    return (
      <div className="relative w-full h-full bg-[#021517]">
        <VeyraPointCloud interactive={false} pointDensity={8000} />
        <div className="pointer-events-none absolute bottom-4 left-4 font-mono text-[10px] tracking-[0.14em] uppercase text-white/58">
          PYTORCH + OPENCV + DEPTH ESTIMATION · XYZ VOXEL STREAM
        </div>
      </div>
    );
  }
  if (type === "healthcare") {
    return <HealthcareTelemetryCanvas />;
  }
  return <KolamGenerativeCanvas />;
}
