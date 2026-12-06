"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { FULLSCREEN_VERT } from "./hero/shaders/fullscreen.vert";
import { TRAIL_FRAG } from "./hero/shaders/trail.frag";
import { INK_HERO_FRAG } from "./hero/shaders/inkHero.frag";

export const SHADER_CONFIG = {
  brushRadius: 0.075,
  velocityScale: 1.35,
  warpStrength: 0.045,
  turbulenceWarp: 0.028,
  voronoiScale: 7.5,
  hatchFreq: 260.0,
  decayBase: 0.968,
} as const;

export function HeroInkCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let resizeTimer: number | undefined;
    let isDisposed = false;
    let isVisible = true;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouchDevice =
      window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x021517, 1);

    const rect = container.getBoundingClientRect();
    const initWidth = Math.max(rect.width, 320);
    const initHeight = Math.max(rect.height, 160);
    renderer.setSize(initWidth, initHeight, false);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.pointerEvents = "none";
    container.appendChild(renderer.domElement);

    // Stage A — HiDPI Offscreen Typography Texture
    const textCanvas = document.createElement("canvas");
    const textCtx = textCanvas.getContext("2d");
    const textTexture = new THREE.CanvasTexture(textCanvas);
    textTexture.minFilter = THREE.LinearFilter;
    textTexture.magFilter = THREE.LinearFilter;
    textTexture.wrapS = THREE.ClampToEdgeWrapping;
    textTexture.wrapT = THREE.ClampToEdgeWrapping;

    const renderTypographyTexture = (w: number, h: number) => {
      if (!textCtx) return;
      const texW = Math.min(Math.round(w * dpr), 2880);
      const texH = Math.min(Math.round(h * dpr), 1080);
      textCanvas.width = texW;
      textCanvas.height = texH;

      // Clear transparent so alpha channel carries crisp anti-aliased glyph mask
      textCtx.clearRect(0, 0, texW, texH);

      const word = "ANANDARRAMAN";
      const resolvedFont = wordmarkRef.current
        ? getComputedStyle(wordmarkRef.current).fontFamily
        : '"Anton", Impact, sans-serif';

      const fontSize = Math.round(texH * 0.76);
      textCtx.font = `400 ${fontSize}px ${resolvedFont}`;

      const metrics = textCtx.measureText(word);
      const measuredW = metrics.width || texW;
      const targetWidth = texW * 0.95;
      const scaleX = targetWidth / measuredW;

      const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
      const descent = metrics.actualBoundingBoxDescent || fontSize * 0.08;
      const centerY = texH / 2 + (ascent - descent) / 2;

      textCtx.save();
      textCtx.translate(texW / 2, centerY);
      textCtx.scale(scaleX, 1.0);
      textCtx.fillStyle = "#ffffff";
      textCtx.textAlign = "center";
      textCtx.textBaseline = "alphabetic";
      textCtx.font = `400 ${fontSize}px ${resolvedFont}`;
      textCtx.fillText(word, 0, 0);
      textCtx.restore();

      textTexture.needsUpdate = true;
    };

    // Stage B — Ping-Pong Velocity & Fluid Trail FBO (HalfFloatType with UnsignedByteType fallback)
    const gl = renderer.getContext();
    const supportsHalfFloat =
      renderer.capabilities.isWebGL2 &&
      Boolean(
        gl.getExtension("EXT_color_buffer_float") ||
          gl.getExtension("EXT_color_buffer_half_float")
      );

    const fboWidth = 512;
    const fboHeight = 256;
    const fboOptions: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };

    let trailA = new THREE.WebGLRenderTarget(fboWidth, fboHeight, fboOptions);
    let trailB = new THREE.WebGLRenderTarget(fboWidth, fboHeight, fboOptions);

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeom = new THREE.PlaneGeometry(2, 2);

    const currMouse = new THREE.Vector2(0.86, 0.5);
    const prevMouse = new THREE.Vector2(0.86, 0.5);
    const frameVel = new THREE.Vector2(0, 0);
    let hasHovered = false;
    let firstFrame = true;

    const trailMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: TRAIL_FRAG,
      uniforms: {
        uPrevTrail: { value: trailA.texture },
        uMouse: { value: currMouse.clone() },
        uPrevMouse: { value: prevMouse.clone() },
        uVelocity: { value: new THREE.Vector2(0, 0) },
        uBrushRadius: { value: SHADER_CONFIG.brushRadius },
        uVelocityScale: { value: SHADER_CONFIG.velocityScale },
        uDecayBase: { value: SHADER_CONFIG.decayBase },
        uAspect: { value: initWidth / initHeight },
        uTime: { value: 0 },
        uDt: { value: 1 / 60 },
        uAmbientWeight: {
          value: prefersReducedMotion ? 0.0 : isTouchDevice ? 0.42 : 0.24,
        },
        uFirstFrame: { value: 1.0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    const trailScene = new THREE.Scene();
    trailScene.add(new THREE.Mesh(quadGeom, trailMat));

    // Stage C — Final Composite Shader (Voronoi Ink + Engraved Hatching + Paper Grain)
    const compositeMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: INK_HERO_FRAG,
      uniforms: {
        uTextTex: { value: textTexture },
        uTrailTex: { value: trailB.texture },
        uResolution: {
          value: new THREE.Vector2(initWidth * dpr, initHeight * dpr),
        },
        uAspect: { value: initWidth / initHeight },
        uTime: { value: 0 },
        uWarpStrength: { value: SHADER_CONFIG.warpStrength },
        uTurbulenceWarp: { value: SHADER_CONFIG.turbulenceWarp },
        uVoronoiScale: { value: SHADER_CONFIG.voronoiScale },
        uHatchFreq: { value: SHADER_CONFIG.hatchFreq },
      },
      depthTest: false,
      depthWrite: false,
    });

    const compositeScene = new THREE.Scene();
    compositeScene.add(new THREE.Mesh(quadGeom, compositeMat));

    const pendingMouse = new THREE.Vector2(0.86, 0.5);
    let pointerDirty = false;

    const handlePointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const bounds = container.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;

      const nx = THREE.MathUtils.clamp(
        (e.clientX - bounds.left) / bounds.width,
        0,
        1
      );
      const ny = THREE.MathUtils.clamp(
        1.0 - (e.clientY - bounds.top) / bounds.height,
        0,
        1
      );

      if (!hasHovered) {
        hasHovered = true;
        currMouse.set(nx, ny);
        prevMouse.set(nx, ny);
      }
      pendingMouse.set(nx, ny);
      pointerDirty = true;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      const w = Math.max(entry.contentRect.width, 320);
      const h = Math.max(entry.contentRect.height, 160);

      renderer.setSize(w, h, false);
      trailMat.uniforms.uAspect.value = w / h;
      compositeMat.uniforms.uAspect.value = w / h;
      compositeMat.uniforms.uResolution.value.set(w * dpr, h * dpr);

      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!isDisposed) {
          renderTypographyTexture(w, h);
        }
      }, 60);
    });
    resizeObserver.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    void document.fonts.ready.then(() => {
      if (isDisposed) return;
      const r = container.getBoundingClientRect();
      renderTypographyTexture(Math.max(r.width, 320), Math.max(r.height, 160));
      setWebglReady(true);
    });

    renderTypographyTexture(initWidth, initHeight);

    let lastFrameTime = performance.now();

    const animate = (now: number) => {
      if (isDisposed) return;
      rafId = requestAnimationFrame(animate);

      if (!isVisible || document.hidden) {
        lastFrameTime = now;
        return;
      }

      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      if (pointerDirty) {
        prevMouse.copy(currMouse);
        currMouse.copy(pendingMouse);
        frameVel.subVectors(currMouse, prevMouse);
        pointerDirty = false;
      } else {
        prevMouse.copy(currMouse);
        frameVel.set(0, 0);
      }

      const ambientTarget = prefersReducedMotion
        ? 0.0
        : isTouchDevice || !hasHovered
        ? 0.34
        : 0.0;

      trailMat.uniforms.uPrevTrail.value = trailA.texture;
      trailMat.uniforms.uMouse.value.copy(currMouse);
      trailMat.uniforms.uPrevMouse.value.copy(prevMouse);
      trailMat.uniforms.uVelocity.value.copy(frameVel);
      trailMat.uniforms.uTime.value = now * 0.001;
      trailMat.uniforms.uDt.value = dt;
      trailMat.uniforms.uAmbientWeight.value = THREE.MathUtils.lerp(
        trailMat.uniforms.uAmbientWeight.value,
        ambientTarget,
        0.04
      );
      trailMat.uniforms.uFirstFrame.value = firstFrame ? 1.0 : 0.0;
      firstFrame = false;

      renderer.setRenderTarget(trailB);
      renderer.render(trailScene, orthoCam);

      compositeMat.uniforms.uTrailTex.value = trailB.texture;
      compositeMat.uniforms.uTime.value = now * 0.001;

      renderer.setRenderTarget(null);
      renderer.render(compositeScene, orthoCam);

      // Swap ping-pong FBO targets
      const tmp = trailA;
      trailA = trailB;
      trailB = tmp;
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      trailA.dispose();
      trailB.dispose();
      quadGeom.dispose();
      trailMat.dispose();
      compositeMat.dispose();
      textTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden"
      aria-label="ANANDARRAMAN interactive fluid ink wordmark"
    >
      {/* Accessible, selectable DOM wordmark synced beneath/over WebGL */}
      <h1
        ref={wordmarkRef}
        className={`absolute inset-0 z-10 flex items-center justify-center font-display uppercase leading-[0.88] tracking-[-0.03em] text-center whitespace-nowrap select-text selection:bg-[#20454c]/60 selection:text-white transition-colors duration-300 ${
          webglReady ? "text-transparent" : "text-white"
        }`}
        style={{
          fontSize: "clamp(3.2rem, 11.5vw, 13rem)",
        }}
      >
        ANANDARRAMAN
      </h1>
    </div>
  );
}
