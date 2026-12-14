// From hiregram's scene: points on a sphere, pushed along a looping curl-noise field.
// Simplex noise by Ashima Arts and Stefan Gustavson (MIT).
export const VERTEX = `
attribute vec3 position;
attribute float aSize;

uniform float uTime;
uniform float uPointSize;
uniform vec3 uCamera;
uniform vec2 uLens;
uniform vec2 uDepth;

varying float vDepth;
varying float vDensity;
varying float vSize;

vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  vec3 ns = 0.142857142857 * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = 1.79284291400159 - 0.85373472095314 * vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec3 snoiseVec3(vec3 x) {
  return vec3(
    snoise(x),
    snoise(vec3(x.y - 19.1, x.z + 33.4, x.x + 5.2)),
    snoise(vec3(x.z + 74.2, x.x - 124.5, x.y + 99.4)));
}

// Two offset fields blended around a circle, so the motion loops without a jump.
vec3 loopedNoise(vec3 p) {
  float angle = uTime / 15.0 * 6.28318530718;
  return snoiseVec3(p) * cos(angle) + snoiseVec3(p + vec3(41.13, 82.23, 113.75)) * sin(angle);
}

vec3 curl(vec3 p) {
  const float e = 0.01;
  vec3 dx = vec3(e, 0.0, 0.0);
  vec3 dy = vec3(0.0, e, 0.0);
  vec3 dz = vec3(0.0, 0.0, e);
  vec3 px = loopedNoise(p + dx) - loopedNoise(p - dx);
  vec3 py = loopedNoise(p + dy) - loopedNoise(p - dy);
  vec3 pz = loopedNoise(p + dz) - loopedNoise(p - dz);
  return vec3(py.z - pz.y, pz.x - px.z, px.y - py.x) / (2.0 * e);
}

void main() {
  vec3 push = curl(position * 0.6) * 0.1;
  vec3 pos = (position + push) * (1.0 + 0.11 * sin(uTime * 1.5));

  float a = uTime * 0.025;
  pos = vec3(pos.x * cos(a) + pos.z * sin(a), pos.y, pos.z * cos(a) - pos.x * sin(a));

  vec3 view = pos - uCamera;
  float depth = -view.z;
  gl_Position = vec4(
    view.x * uLens.x,
    view.y * uLens.y,
    depth * (uDepth.y + uDepth.x) / (uDepth.y - uDepth.x) - 2.0 * uDepth.y * uDepth.x / (uDepth.y - uDepth.x),
    depth);
  gl_PointSize = uPointSize * aSize / max(depth, 0.1);

  vDepth = depth;
  vDensity = length(push);
  vSize = aSize;
}
`;

export const FRAGMENT = `
precision mediump float;

uniform float uGlow;
uniform vec2 uDepthFade;
uniform vec3 uColor;

varying float vDepth;
varying float vDensity;
varying float vSize;

void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;

  // Larger points are softer and dimmer, so they read as out of focus.
  float big = clamp((vSize - 1.0) / 2.0, 0.0, 1.0);
  float sprite = exp(-d * mix(7.5, 3.2, big));
  float fade = 0.22 + 0.78 * clamp((uDepthFade.y - vDepth) / (uDepthFade.y - uDepthFade.x), 0.0, 1.0);
  float density = 0.42 + 0.58 * smoothstep(0.04, 0.85, vDensity);

  gl_FragColor = vec4(uColor, sprite * fade * density * uGlow * mix(1.0, 0.55, big));
}
`;
