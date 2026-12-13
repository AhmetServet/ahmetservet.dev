// Shader derived from React Bits "Silk" (see LICENSE-REACT-BITS.md), ported
// from three.js / react-three-fiber to a plain full-screen triangle.
const vertex = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragment = `
precision highp float;
varying vec2 vUv;
uniform vec2  iResolution;
uniform float uTime;
uniform vec3  uColor;
uniform float uSpeed;
uniform float uScale;
uniform float uRotation;
uniform float uNoiseIntensity;
uniform float uLightMode;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * uv;
}

void main() {
  float rnd = noise(gl_FragCoord.xy);
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 tex = uv * uScale;
  float tOffset = uSpeed * uTime;

  tex.y += 0.03 * sin(8.0 * tex.x - tOffset);

  float pattern = 0.6 + 0.4 * sin(5.0 * (tex.x + tex.y + cos(3.0 * tex.x + 5.0 * tex.y) + 0.02 * tOffset) + sin(20.0 * (tex.x + tex.y - 0.1 * tOffset)));

  vec3 darkResult = uColor * pattern - vec3(rnd / 15.0 * uNoiseIntensity);

  float fold = smoothstep(0.28, 0.9, pattern);
  float specular = smoothstep(0.72, 0.98, pattern);
  vec3 lightBase = mix(uColor * 0.72, min(uColor * 1.18, vec3(1.0)), fold);
  lightBase = mix(lightBase, vec3(1.0), specular * 0.92);
  float fineNoise = noise(gl_FragCoord.xy * 0.63 + vec2(17.0, 41.0));
  float grainStrength = clamp(uNoiseIntensity * 0.038, 0.0, 0.16);
  vec3 lightResult = lightBase + (rnd + fineNoise - 1.0) * grainStrength;

  // Mixing (instead of branching) lets the theme switch cross-fade.
  gl_FragColor = vec4(clamp(mix(darkResult, lightResult, uLightMode), 0.0, 1.0), 1.0);
}
`;

export default {
  requiresWebgl2: false,
  vertex,
  fragment,
  uniforms: {
    uTime: 0,
    uSpeed: 1.2,
    uScale: 1.5,
    uNoiseIntensity: 0.65,
    uRotation: 0.08
  },
  palettes: {
    light: { uColor: '#a6a6a4', uLightMode: 1 },
    dark: { uColor: '#4b4d50', uLightMode: 0 }
  },
  tick(uniforms, seconds) {
    uniforms.uTime.value = seconds * 0.1;
  }
};
