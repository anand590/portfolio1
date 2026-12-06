export const TRAIL_FRAG = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uPrevTrail;
  uniform vec2 uMouse;
  uniform vec2 uPrevMouse;
  uniform vec2 uVelocity;
  uniform float uBrushRadius;
  uniform float uVelocityScale;
  uniform float uDecayBase;
  uniform float uAspect;
  uniform float uTime;
  uniform float uDt;
  uniform float uAmbientWeight;
  uniform float uFirstFrame;

  // 2D Simplex Noise (Ashima Arts / Ian McEwan)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,  // (3.0 - sqrt(3.0)) / 6.0
      0.366025403784439,  // 0.5 * (sqrt(3.0) - 1.0)
     -0.577350269189626,  // -1.0 + 2.0 * C.x
      0.024390243902439   // 1.0 / 41.0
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

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * (snoise(p) * 0.5 + 0.5);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Analytical 2D curl from simplex noise finite differences
  vec2 curlField(vec2 p) {
    const float eps = 0.015;
    float n1 = snoise(vec2(p.x, p.y + eps));
    float n2 = snoise(vec2(p.x, p.y - eps));
    float n3 = snoise(vec2(p.x + eps, p.y));
    float n4 = snoise(vec2(p.x - eps, p.y));
    float dNdy = (n1 - n2) / (2.0 * eps);
    float dNdx = (n3 - n4) / (2.0 * eps);
    return vec2(dNdy, -dNdx);
  }

  // Capsule / segment SDF for continuous fluid slashes without circular beads
  float sdSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float denom = max(dot(ba, ba), 1e-6);
    float h = clamp(dot(pa, ba) / denom, 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    if (uFirstFrame > 0.5) {
      gl_FragColor = vec4(0.0, 0.5, 0.5, 1.0);
      return;
    }

    vec2 aspectUv = vec2(vUv.x * uAspect, vUv.y);
    float dt60 = clamp(uDt * 60.0, 0.2, 2.5);

    // Read previous state to compute velocity + curl advection offset
    vec4 currState = texture2D(uPrevTrail, vUv);
    vec2 prevVel = (currState.gb - 0.5) * 2.0;

    vec2 curl = curlField(aspectUv * 3.2 + vec2(uTime * 0.14, -uTime * 0.11));
    vec2 advectAspect = (prevVel * 0.0085 + curl * 0.0014) * dt60;
    vec2 advectUv = vec2(advectAspect.x / max(uAspect, 0.001), advectAspect.y);

    vec4 advected = texture2D(uPrevTrail, clamp(vUv - advectUv, 0.0, 1.0));
    float advEnergy = advected.r;
    vec2 advVel = (advected.gb - 0.5) * 2.0;

    // Non-uniform noise-modulated decay (~1.6 - 2.0s organic filament healing)
    float decayNoise = fbm(aspectUv * 6.0 + uTime * 0.15);
    float decayPerFrame = mix(uDecayBase - 0.013, uDecayBase + 0.014, decayNoise);
    float decayedEnergy = advEnergy * pow(decayPerFrame, dt60);
    // Floor step guarantees clean return to zero even on 8-bit UnsignedByteType fallback
    decayedEnergy = max(0.0, decayedEnergy - 0.0022 * dt60);

    // Continuous pointer segment capsule SDF in aspect-corrected space
    vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
    vec2 b = vec2(uMouse.x * uAspect, uMouse.y);
    float speed = length(vec2(uVelocity.x * uAspect, uVelocity.y));

    float radius = uBrushRadius + clamp(speed * 0.65, 0.0, uBrushRadius * 0.9);
    float segDist = sdSegment(aspectUv, a, b);

    // Slightly break brush silhouette organically with noise so edges never read as circles
    float edgeNoise = (snoise(aspectUv * 18.0 + uTime * 1.4) * 0.5 + 0.5) * 0.018;
    float pointerMask = smoothstep(radius + edgeNoise, radius * 0.08, segDist);
    float activePower = clamp(smoothstep(0.0003, 0.022, speed) * uVelocityScale, 0.0, 1.0);
    float pointerEnergy = pointerMask * activePower;

    // Subtle slow ambient ink drift across the last two letters ("AN") when idle / touch
    vec2 ambPrev = vec2(
      (0.845 + 0.055 * sin((uTime - 0.03) * 0.55)) * uAspect,
      0.50 + 0.13 * cos((uTime - 0.03) * 0.72)
    );
    vec2 ambCurr = vec2(
      (0.845 + 0.055 * sin(uTime * 0.55)) * uAspect,
      0.50 + 0.13 * cos(uTime * 0.72)
    );
    float ambDist = sdSegment(aspectUv, ambPrev, ambCurr);
    float ambEnergy = smoothstep(uBrushRadius * 1.15, 0.005, ambDist) * uAmbientWeight;
    vec2 ambVel = normalize(ambCurr - ambPrev + vec2(1e-4)) * 0.18 * uAmbientWeight;

    float nextEnergy = clamp(max(decayedEnergy, max(pointerEnergy, ambEnergy)), 0.0, 1.0);

    vec2 pointerDir = clamp(uVelocity * 16.0 * uVelocityScale, -1.0, 1.0);
    vec2 injectedVel = (pointerEnergy >= ambEnergy) ? pointerDir : ambVel;
    float injectWeight = clamp(max(pointerEnergy, ambEnergy) * 1.35, 0.0, 1.0);

    vec2 nextVel = mix(advVel * pow(0.92, dt60), injectedVel, injectWeight);
    if (nextEnergy < 0.005) {
      nextVel = vec2(0.0);
    }

    vec2 encodedVel = 0.5 + clamp(nextVel, -1.0, 1.0) * 0.5;
    gl_FragColor = vec4(nextEnergy, encodedVel.x, encodedVel.y, 1.0);
  }
`;
