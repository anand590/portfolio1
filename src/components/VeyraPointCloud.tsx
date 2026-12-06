"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

interface VeyraPointCloudProps {
  interactive?: boolean;
  wireframeMode?: boolean;
  pointDensity?: number;
  className?: string;
}

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uPointSize;
  uniform vec2 uPointer;
  attribute float aLayer;
  varying float vLayer;
  varying float vDepth;

  void main() {
    vLayer = aLayer;
    vec3 pos = position;

    // Subtle spatial reconstruction breathing wave
    float wave = sin(pos.x * 2.2 + uTime * 1.1) * cos(pos.z * 2.2 - uTime * 0.9) * 0.08;
    pos.y += wave * (0.4 + aLayer * 0.6);

    // Interactive pointer parallax field
    pos.x += uPointer.x * 0.14 * aLayer;
    pos.z += uPointer.y * 0.14 * aLayer;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = clamp((-mvPosition.z - 2.0) / 5.0, 0.0, 1.0);
    gl_PointSize = uPointSize * (1.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const POINT_FRAG = /* glsl */ `
  varying float vLayer;
  varying float vDepth;

  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;

    vec3 colTeal = vec3(0.1255, 0.2706, 0.2980); // #20454c
    vec3 colWhite = vec3(1.0, 1.0, 1.0);

    vec3 color = mix(colTeal, colWhite, smoothstep(0.35, 0.95, vLayer));
    float alpha = (1.0 - smoothstep(0.4, 1.0, r)) * (1.0 - vDepth * 0.45);
    gl_FragColor = vec4(color, alpha);
  }
`;

export function VeyraPointCloud({
  interactive = false,
  wireframeMode = false,
  pointDensity = 9500,
  className = "",
}: VeyraPointCloudProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wireframeRef = useRef(wireframeMode);

  useEffect(() => {
    wireframeRef.current = wireframeMode;
  }, [wireframeMode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let isDisposed = false;
    let isVisible = true;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setClearColor(0x021517, 0);

    const rect = container.getBoundingClientRect();
    const width = Math.max(rect.width, 280);
    const height = Math.max(rect.height, 220);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 1.35, 4.4);
    camera.lookAt(0, 0, 0);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Deterministic pseudo-random generator for reproducible architectural point cloud
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const count = pointDensity;
    const positions = new Float32Array(count * 3);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const mode = rand();

      if (mode < 0.45) {
        // Architectural stepped facade & depth terrain scan
        const gx = (rand() - 0.5) * 3.4;
        const gz = (rand() - 0.5) * 3.4;
        const stepHeight =
          Math.floor((Math.sin(gx * 1.9) * Math.cos(gz * 1.7) + 1.0) * 3.0) *
          0.22;
        const radialMask = Math.hypot(gx, gz) < 1.65 ? 1.0 : 0.25;
        positions[i3] = gx;
        positions[i3 + 1] = (stepHeight - 0.55) * radialMask + (rand() - 0.5) * 0.04;
        positions[i3 + 2] = gz;
        layers[i] = 0.25 + radialMask * 0.7;
      } else if (mode < 0.8) {
        // Central volumetric voxel monolith / depth core
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        const radius = 0.55 + Math.pow(rand(), 0.65) * 0.65;
        positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i3 + 1] = radius * Math.cos(phi) * 0.9 + 0.15;
        positions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        layers[i] = 0.55 + rand() * 0.45;
      } else {
        // Orbital LiDAR calibration ring
        const angle = rand() * Math.PI * 2;
        const ringR = 1.65 + (rand() - 0.5) * 0.14;
        positions[i3] = Math.cos(angle) * ringR;
        positions[i3 + 1] = (rand() - 0.5) * 0.12 - 0.2;
        positions[i3 + 2] = Math.sin(angle) * ringR;
        layers[i] = 0.85;
      }
    }

    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointGeo.setAttribute("aLayer", new THREE.BufferAttribute(layers, 1));

    const pointMat = new THREE.ShaderMaterial({
      vertexShader: POINT_VERT,
      fragmentShader: POINT_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPointSize: { value: interactive ? 11.5 : 8.5 },
        uPointer: { value: new THREE.Vector2(0, 0) },
      },
    });

    const points = new THREE.Points(pointGeo, pointMat);
    rootGroup.add(points);

    // Optional structural wireframe mesh for modal inspection toggle
    const wireGeo = new THREE.IcosahedronGeometry(1.12, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    wireMesh.position.y = 0.15;
    wireMesh.visible = wireframeRef.current;
    rootGroup.add(wireMesh);

    // Hairline scan base grid
    const gridHelper = new THREE.GridHelper(3.8, 16, 0x20454c, 0x20454c);
    gridHelper.position.y = -0.75;
    const gridMats = Array.isArray(gridHelper.material)
      ? gridHelper.material
      : [gridHelper.material];
    gridMats.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.4;
    });
    rootGroup.add(gridHelper);

    const pointer = new THREE.Vector2(0, 0);
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let manualRotY = 0;
    let manualRotX = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      dragStart = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      const bounds = container.getBoundingClientRect();
      if (bounds.width <= 0 || bounds.height <= 0) return;
      const nx = ((e.clientX - bounds.left) / bounds.width) * 2 - 1;
      const ny = -(((e.clientY - bounds.top) / bounds.height) * 2 - 1);
      pointer.set(
        THREE.MathUtils.clamp(nx, -1, 1),
        THREE.MathUtils.clamp(ny, -1, 1)
      );

      if (interactive && isDragging) {
        const dx = e.clientX - dragStart.x;
        const dy = e.clientY - dragStart.y;
        dragStart = { x: e.clientX, y: e.clientY };
        manualRotY += dx * 0.0065;
        manualRotX = THREE.MathUtils.clamp(manualRotX + dy * 0.004, -0.65, 0.65);
      }
    };

    container.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 180);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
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

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let lastTime = performance.now();
    const animate = (now: number) => {
      if (isDisposed) return;
      rafId = requestAnimationFrame(animate);

      if (!isVisible || document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      pointMat.uniforms.uTime.value = now * 0.001;
      pointMat.uniforms.uPointer.value.lerp(pointer, 0.06);
      wireMesh.visible = wireframeRef.current;

      if (!prefersReducedMotion && !isDragging) {
        manualRotY += dt * 0.18;
      }

      rootGroup.rotation.y = THREE.MathUtils.lerp(
        rootGroup.rotation.y,
        manualRotY + pointer.x * 0.18,
        0.08
      );
      rootGroup.rotation.x = THREE.MathUtils.lerp(
        rootGroup.rotation.x,
        manualRotX + pointer.y * 0.08,
        0.08
      );

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      container.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      pointGeo.dispose();
      pointMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      gridHelper.geometry.dispose();
      gridMats.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactive, pointDensity]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full ${
        interactive ? "cursor-grab active:cursor-grabbing" : ""
      } ${className}`}
    />
  );
}
