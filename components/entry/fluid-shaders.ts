/* Shaders del revelado líquido (WebGL2). Simulación «stable fluids»:
   velocidad → vorticidad → divergencia → presión → gradiente → advección.
   Encima corren dos campos propios del cuarto oscuro:
   - dye.r: el revelador que agita la visitante; se mueve con el fluido y se gasta.
   - dye.g: la textura de la niebla; se arremolina pero no se gasta.
   - develop.r: cuánto se ha revelado la copia. No se mueve: la plata revelada
     se queda en el papel, igual que en la charola. */

export const baseVertexShader = /* glsl */ `#version 300 es
precision highp float;
in vec2 aPosition;
uniform vec2 uTexel;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(uTexel.x, 0.0);
  vR = vUv + vec2(uTexel.x, 0.0);
  vT = vUv + vec2(0.0, uTexel.y);
  vB = vUv - vec2(0.0, uTexel.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const header = /* glsl */ `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
out vec4 outColor;
`;

const noise = /* glsl */ `
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * valueNoise(p);
    p *= 2.03;
    amplitude *= 0.5;
  }
  return value;
}
`;

export const mistInitShader = `${header}${noise}
uniform float uAspect;
uniform float uSeed;
void main() {
  vec2 p = vUv * vec2(uAspect, 1.0) * 3.2 + uSeed;
  outColor = vec4(0.0, fbm(p), 0.0, 1.0);
}`;

export const clearShader = `${header}
uniform sampler2D uTexture;
uniform float uValue;
void main() {
  outColor = uValue * texture(uTexture, vUv);
}`;

export const splatShader = `${header}
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec3 uColor;
uniform vec2 uPoint;
uniform float uRadius;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  outColor = vec4(texture(uTarget, vUv).xyz + splat, 1.0);
}`;

export const advectionShader = `${header}
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uVelocityTexel;
uniform float uDt;
uniform vec3 uDissipation;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uVelocityTexel;
  vec3 result = texture(uSource, coord).xyz;
  outColor = vec4(result / (1.0 + uDissipation * uDt), 1.0);
}`;

export const divergenceShader = `${header}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  outColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`;

export const curlShader = `${header}
uniform sampler2D uVelocity;
void main() {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  outColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
}`;

export const vorticityShader = `${header}
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float uCurlStrength;
uniform float uDt;
void main() {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy + force * uDt;
  outColor = vec4(clamp(velocity, -1000.0, 1000.0), 0.0, 1.0);
}`;

export const pressureShader = `${header}
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((L + R + B + T - divergence) * 0.25, 0.0, 0.0, 1.0);
}`;

export const gradientSubtractShader = `${header}
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main() {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy - vec2(R - L, T - B);
  outColor = vec4(velocity, 0.0, 1.0);
}`;

/* El revelador acumula imagen donde llega. uReveal abre el resto desde el
   último punto con un borde irregular, como el químico al cubrir la copia. */
export const developShader = `${header}${noise}
uniform sampler2D uDevelop;
uniform sampler2D uDye;
uniform float uDt;
uniform float uRate;
uniform float uAspect;
uniform vec2 uOrigin;
uniform float uReveal;
uniform float uMaxRadius;
void main() {
  float developed = texture(uDevelop, vUv).r;
  float chemical = clamp(texture(uDye, vUv).r, 0.0, 1.0);
  developed = min(1.0, developed + chemical * uRate * uDt);

  if (uReveal > 0.0) {
    vec2 p = vUv - uOrigin;
    p.x *= uAspect;
    float edge = (fbm(vUv * vec2(uAspect, 1.0) * 4.0) - 0.5) * 0.35;
    float front = uReveal * uMaxRadius;
    developed = max(developed, smoothstep(front, front - 0.2, length(p) + edge));
  }

  outColor = vec4(developed, 0.0, 0.0, 1.0);
}`;

/* Copia de baja resolución para medir cuánto se ha revelado. */
export const coverageShader = `${header}
uniform sampler2D uDevelop;
void main() {
  outColor = vec4(texture(uDevelop, vUv).r, 0.0, 0.0, 1.0);
}`;

export const displayShader = `${header}
uniform sampler2D uDye;
uniform sampler2D uDevelop;
uniform vec3 uFog;
uniform vec3 uGlow;
uniform vec3 uSheen;
uniform float uOpacity;
void main() {
  vec3 dye = texture(uDye, vUv).rgb;
  float developed = texture(uDevelop, vUv).r;
  float chemical = clamp(dye.r, 0.0, 1.0);

  /* La superficie del químico refleja la luz roja: relieve a partir del gradiente. */
  float dl = texture(uDye, vL).r;
  float dr = texture(uDye, vR).r;
  float dt = texture(uDye, vT).r;
  float db = texture(uDye, vB).r;
  vec3 normal = normalize(vec3(dl - dr, db - dt, 0.06));
  float highlight = pow(clamp(dot(normal, normalize(vec3(-0.35, 0.55, 1.0))), 0.0, 1.0), 12.0);

  float mist = dye.g;
  float alpha = uOpacity * (0.8 + 0.16 * mist) * (1.0 - developed);
  vec3 color = uFog * (0.7 + 0.6 * mist);
  color += uSheen * chemical * (0.12 + 0.55 * highlight);

  /* Frente de revelado: el borde donde la imagen apenas aparece se calienta. */
  float front = smoothstep(0.0, 0.45, developed) * smoothstep(1.0, 0.55, developed);
  color = mix(color, uGlow, front * 0.55);
  alpha = max(alpha, front * 0.3 * uOpacity);

  outColor = vec4(color * alpha, alpha);
}`;
