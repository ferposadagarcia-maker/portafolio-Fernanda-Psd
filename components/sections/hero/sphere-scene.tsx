"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { OrganicSphere } from "./organic-sphere";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

function SceneContent({ isMobile }: { isMobile: boolean }) {
  const reducedMotion = useReducedMotion();

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} color="#fff8f0" />
      <pointLight position={[-3, 2, 4]} intensity={0.6} color="#ffd7e0" />
      <pointLight position={[3, -2, 2]} intensity={0.4} color="#c7d4ff" />
      <OrganicSphere reducedMotion={reducedMotion} isMobile={isMobile} />
    </>
  );
}

export function SphereScene() {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    setMounted(true);
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);

    try {
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      setHasWebGL(!!gl);
    } catch {
      setHasWebGL(false);
    }

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  if (!mounted) {
    return <div className="h-full w-full" aria-hidden="true" />;
  }

  if (!hasWebGL) {
    return (
      <div
        className="flex h-full w-full items-center justify-center"
        aria-hidden="true"
      >
        <div className="h-[280px] w-[280px] rounded-full bg-gradient-to-br from-[rgba(166,166,161,0.25)] via-[rgba(242,239,232,0.4)] to-[rgba(112,43,59,0.15)] blur-xl md:h-[420px] md:w-[420px]" />
      </div>
    );
  }

  return (
    <div className="h-full w-full" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5.5], fov: 45 }}
        dpr={isMobile ? [1, 1.5] : [1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <SceneContent isMobile={isMobile} />
        </Suspense>
      </Canvas>
    </div>
  );
}
