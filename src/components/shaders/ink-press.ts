/**
 * Inline GLSL shaders for the desktop STAGE hover preview ink-press effect.
 */

export const INK_PRESS_VERTEX = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const INK_PRESS_FRAGMENT = /* glsl */ `
precision highp float;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uTextureSize;
uniform vec2 uMouse;
uniform float uProgress;
uniform float uTime;
uniform vec3 uPaperTone;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

vec2 coverTopUv(vec2 uv, vec2 res, vec2 texSize) {
  float panelAspect = res.x / max(res.y, 1.0);
  float texAspect = texSize.x / max(texSize.y, 1.0);
  vec2 st = uv;

  if (texAspect > panelAspect) {
    float scale = panelAspect / texAspect;
    st.x = (st.x - 0.5) * scale + 0.5;
  } else {
    float scale = texAspect / panelAspect;
    // Pin top edge (vUv.y = 1.0 in OGL with flipY = true) to match object-position: top
    st.y = 1.0 - (1.0 - st.y) * scale;
  }

  return st;
}

void main() {
  vec2 uv = coverTopUv(vUv, uResolution, uTextureSize);

  // Cursor-driven UV warp: <= 2.5px displacement at ~400px panel width, fading away from cursor
  vec2 cursorDist = vUv - uMouse;
  float warpAmt = 0.006 * exp(-length(cursorDist) * 4.5);
  vec2 warpDir = normalize(cursorDist + vec2(0.0001));
  uv += warpDir * warpAmt;

  // Low-amplitude ink bleed noise
  float noise = hash(uv * 200.0 + uTime * 0.15) - 0.5;
  uv += vec2(noise) * 0.0012;

  // Radial ink-press reveal mask expanding from center
  vec2 centered = vUv - 0.5;
  float dist = length(centered * vec2(1.0, 0.85));
  float feather = 0.16;
  float radius = mix(-feather, 0.84, clamp(uProgress, 0.0, 1.0));
  float mask = 1.0 - smoothstep(radius - feather, radius + feather, dist);

  // Chromatic misregistration at the reveal edge
  float fringe = 4.0 * mask * (1.0 - mask);
  vec2 fringeOffset = normalize(centered + vec2(0.0001)) * fringe * 0.018;

  vec2 uvR = clamp(uv + fringeOffset, 0.001, 0.999);
  vec2 uvG = clamp(uv, 0.001, 0.999);
  vec2 uvB = clamp(uv - fringeOffset, 0.001, 0.999);

  float r = texture2D(uTexture, uvR).r;
  float g = texture2D(uTexture, uvG).g;
  float b = texture2D(uTexture, uvB).b;

  vec3 texRgb = vec3(r, g, b);
  vec3 finalColor = mix(uPaperTone, texRgb, mask);

  float grain = (hash(vUv * max(uResolution, vec2(1.0)) + uTime) - 0.5) * 0.03;
  finalColor += grain * mask;

  gl_FragColor = vec4(finalColor, mask);
}
`;
