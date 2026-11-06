"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

interface OrganicSphereProps {
  reducedMotion: boolean;
  isMobile: boolean;
}

export function OrganicSphere({ reducedMotion, isMobile }: OrganicSphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const detail = isMobile ? 64 : 128;
    return new THREE.IcosahedronGeometry(1.8, detail > 100 ? 5 : 4);
  }, [isMobile]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color("#f5f1ea") },
      uColorB: { value: new THREE.Color("#d9c6c8") },
      uColorC: { value: new THREE.Color("#702B3B") },
      uColorD: { value: new THREE.Color("#a6a6a1") },
    }),
    []
  );

  useFrame((state) => {
    if (!meshRef.current || !materialRef.current) return;
    const time = reducedMotion ? 0 : state.clock.getElapsedTime();
    materialRef.current.uniforms.uTime.value = time;
    if (!reducedMotion) {
      meshRef.current.rotation.y = time * 0.06;
      meshRef.current.rotation.x = Math.sin(time * 0.08) * 0.08;
      meshRef.current.position.y = Math.sin(time * 0.4) * 0.03;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} scale={isMobile ? 1.25 : 1.75}>
      <shaderMaterial
        ref={materialRef}
        transparent
        uniforms={uniforms}
        vertexShader={`
          uniform float uTime;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          varying vec3 vWorldPosition;
          varying float vDisplacement;

          vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
          vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
          vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

          float snoise(vec3 v) {
            const vec2 C = vec2(1.0/6.0, 1.0/3.0);
            const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
            vec3 i  = floor(v + dot(v, C.yyy));
            vec3 x0 = v - i + dot(i, C.xxx);
            vec3 g = step(x0.yzx, x0.xyz);
            vec3 l = 1.0 - g;
            vec3 i1 = min(g.xyz, l.zxy);
            vec3 i2 = max(g.xyz, l.zxy);
            vec3 x1 = x0 - i1 + C.xxx;
            vec3 x2 = x0 - i2 + C.yyy;
            vec3 x3 = x0 - D.yyy;
            i = mod289(i);
            vec4 p = permute(permute(permute(
                      i.z + vec4(0.0, i1.z, i2.z, 1.0))
                    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
            float n_ = 0.142857142857;
            vec3 ns = n_ * D.wyz - D.xzx;
            vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
            vec4 x_ = floor(j * ns.z);
            vec4 y_ = floor(j - 7.0 * x_);
            vec4 x = x_ * ns.x + ns.yyyy;
            vec4 y = y_ * ns.x + ns.yyyy;
            vec4 h = 1.0 - abs(x) - abs(y);
            vec4 b0 = vec4(x.xy, y.xy);
            vec4 b1 = vec4(x.zw, y.zw);
            vec4 s0 = floor(b0)*2.0 + 1.0;
            vec4 s1 = floor(b1)*2.0 + 1.0;
            vec4 sh = -step(h, vec4(0.0));
            vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
            vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
            vec3 p0 = vec3(a0.xy,h.x);
            vec3 p1 = vec3(a0.zw,h.y);
            vec3 p2 = vec3(a1.xy,h.z);
            vec3 p3 = vec3(a1.zw,h.w);
            vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
            p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
            vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
            m = m * m;
            return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
          }

          void main() {
            vec3 pos = position;
            float slowTime = uTime * 0.25;
            
            float noise1 = snoise(pos * 1.2 + vec3(slowTime * 0.3, slowTime * 0.2, 0.0));
            float noise2 = snoise(pos * 2.5 - vec3(0.0, slowTime * 0.15, slowTime * 0.25));
            float noise3 = snoise(pos * 0.8 + vec3(slowTime * 0.1));
            
            float displacement = noise1 * 0.12 + noise2 * 0.06 + noise3 * 0.08;
            
            // Organic extensions - controlled bulges
            float extension1 = smoothstep(0.3, 0.8, sin(pos.x * 2.0 + slowTime * 0.5) * cos(pos.y * 1.5));
            float extension2 = smoothstep(0.4, 0.9, cos(pos.y * 2.2 - slowTime * 0.3) * sin(pos.z * 1.8));
            displacement += extension1 * 0.08 * (0.5 + 0.5 * sin(slowTime * 0.7));
            displacement += extension2 * 0.06 * (0.5 + 0.5 * cos(slowTime * 0.5));
            
            vec3 newPosition = pos + normal * displacement;
            vDisplacement = displacement;
            vNormal = normalize(normalMatrix * normal);
            vec4 worldPosition = modelMatrix * vec4(newPosition, 1.0);
            vWorldPosition = worldPosition.xyz;
            vec4 mvPosition = modelViewMatrix * vec4(newPosition, 1.0);
            vViewPosition = -mvPosition.xyz;
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform float uTime;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uColorC;
          uniform vec3 uColorD;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          varying vec3 vWorldPosition;
          varying float vDisplacement;

          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);
            
            float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.5);
            float fresnelSoft = pow(1.0 - max(dot(normal, viewDir), 0.0), 4.0);
            
            vec3 baseColor = mix(uColorA, uColorB, smoothstep(-0.1, 0.15, vDisplacement));
            baseColor = mix(baseColor, uColorD, fresnel * 0.4);
            
            vec3 iridescence = mix(uColorB, uColorC, fresnelSoft * 0.35);
            iridescence = mix(iridescence, uColorD, sin(vWorldPosition.x * 2.0 + uTime * 0.2) * 0.5 + 0.5);
            
            vec3 color = mix(baseColor, iridescence, 0.45);
            color += uColorC * fresnel * 0.15;
            
            float alpha = 0.72 + fresnel * 0.22;
            
            vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
            float spec = pow(max(dot(reflect(-lightDir, normal), viewDir), 0.0), 32.0);
            color += vec3(1.0, 0.98, 0.95) * spec * 0.35;
            
            gl_FragColor = vec4(color, alpha);
          }
        `}
      />
    </mesh>
  );
}
