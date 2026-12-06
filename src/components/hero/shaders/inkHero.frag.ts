export const INK_HERO_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTextTex;
  uniform sampler2D uTrailTex;
  uniform vec2 uResolution;
  uniform float uAspect;
  uniform float uTime;
  uniform float uWarpStrength;
  uniform float uTurbulenceWarp;
  uniform float uVoronoiScale;
  uniform float uHatchFreq;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  // 2D Simplex Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
     -0.577350269189626,
      0.024390243902439
    );
    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x  = a0.x  * x0.x  + h.x  * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  // 3-octave Simplex FBM
  float fbm3(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * (snoise(p) * 0.5 + 0.5);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v;
  }

  // Drifting Voronoi cellular distance field
  float voronoi(vec2 x, float time) {
    vec2 n = floor(x);
    vec2 f = fract(x);
    float md = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 o = hash22(n + g);
        o = 0.5 + 0.42 * sin(time * 0.65 + 6.2831 * o);
        vec2 r = g + o - f;
        float d = dot(r, r);
        md = min(md, d);
      }
    }
    return clamp(sqrt(md), 0.0, 1.0);
  }

  void main() {
    vec2 aspectUv = vec2(vUv.x * uAspect, vUv.y);

    // Read Fluid Trail FBO (R = energy, GB = encoded velocity)
    vec4 trailData = texture2D(uTrailTex, vUv);
    float trail = trailData.r;
    vec2 vel = (trailData.gb - 0.5) * 2.0;

    // 1. Multi-Scale Procedural Noise
    vec2 drift = vec2(uTime * 0.075, -uTime * 0.05);
    float vorVal = voronoi(aspectUv * uVoronoiScale + drift, uTime);
    float fbmVal = fbm3(aspectUv * 4.5 - drift);
    float inkNoise = clamp(mix(vorVal, fbmVal, 0.5), 0.0, 1.0);

    // 2. Fluid UV Domain Warping along cursor velocity + organic turbulence
    vec2 turbOffset = vec2(inkNoise - 0.5, fbmVal - 0.5) * trail * uTurbulenceWarp;
    vec2 velOffset = vel * trail * uWarpStrength;
    vec2 warpedUV = vUv - velOffset + turbOffset;
    float textMask = texture2D(uTextTex, clamp(warpedUV, 0.0, 1.0)).a;

    // 3. Sharp Ink Erosion Thresholding
    float erosion = clamp(trail * 1.45 - inkNoise * 0.55, 0.0, 1.0);
    float voidCut = smoothstep(0.32, 0.44, erosion);
    float erodedText = textMask * (1.0 - voidCut);

    // Subtle dark-teal bleed tendrils spilling outside letter edges
    float rawText = texture2D(uTextTex, vUv).a;
    float bleedTendrils =
      smoothstep(0.25, 0.65, trail) *
      (1.0 - textMask) *
      smoothstep(0.42, 0.78, inkNoise) *
      smoothstep(0.25, 0.55, rawText + trail * 0.45);

    // 4. Engraved Cross-Hatching Pass (Midtone Band Only — fine angled lines, zero dots)
    float hatchBand =
      smoothstep(0.14, 0.34, erosion) *
      (1.0 - smoothstep(0.42, 0.72, erosion)) *
      textMask;

    // True +45 deg and -35 deg rotated coordinates in aspect-corrected space
    vec2 rotUV1 = vec2(
      aspectUv.x * 0.70710678 - aspectUv.y * 0.70710678,
      aspectUv.x * 0.70710678 + aspectUv.y * 0.70710678
    );
    vec2 rotUV2 = vec2(
      aspectUv.x * 0.81915204 - aspectUv.y * (-0.57357644),
      aspectUv.x * (-0.57357644) + aspectUv.y * 0.81915204
    );

    float strokePerturb = fbmVal * 2.5;
    float hatchWave1 = sin((rotUV1.x * uHatchFreq) + strokePerturb);
    float hatchPrimary = smoothstep(0.15, 0.35, hatchWave1);

    float hatchWave2 = sin((rotUV2.x * (uHatchFreq * 0.92)) - strokePerturb * 0.88);
    float hatchSecondary = smoothstep(0.18, 0.36, hatchWave2) * smoothstep(0.28, 0.52, erosion);

    float hatchStrokes = clamp(hatchPrimary + hatchSecondary * 0.85, 0.0, 1.0) * hatchBand;

    // 5. Non-grid organic micro-splatter flecks flaking off active trail edges
    float fleckA = snoise(aspectUv * 175.0 + vel * 2.4) * 0.5 + 0.5;
    float fleckB = snoise(rotUV2 * 265.0 - drift * 1.8) * 0.5 + 0.5;
    float fleckField = fleckA * 0.58 + fleckB * 0.42;
    float splatter =
      smoothstep(0.15, 0.52, trail) *
      (1.0 - erodedText) *
      smoothstep(0.935, 0.975, fleckField);

    // 6. Three-color ink ramp compositing + high-frequency paper grain
    vec3 colCanvas = vec3(0.00784, 0.08235, 0.09020); // #021517
    vec3 colWash   = vec3(0.12549, 0.27059, 0.29804); // #20454c
    vec3 colInk    = vec3(1.0, 1.0, 1.0);             // #ffffff

    vec3 color = colCanvas;

    // Liquid midtone wash inside hatchBand & outer ink bleed tendrils
    float washMask = clamp(hatchBand * 0.85 + bleedTendrils * 0.72, 0.0, 1.0);
    color = mix(color, colWash, washMask);

    // Crisp white intact/warped typography, fine engraved hatch strokes, and micro-flecks
    float whiteInk = clamp(erodedText * (1.0 - hatchBand * 0.65) + hatchStrokes * 0.88 + splatter * 0.92, 0.0, 1.0);
    color = mix(color, colInk, whiteInk);

    // High-frequency monochrome paper grain (+/-0.018 luminance)
    float grain = (hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 100.0) - 0.5) * 0.036;
    color = clamp(color + grain, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;
