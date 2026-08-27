import { Canvas } from "@react-three/fiber";
import { Physics } from "@react-three/rapier";
import * as THREE from "three";
import { usePlayground } from "@/lib/playground/store";
import { WorldScene } from "./scene";

export function CanvasWorld() {
  const gravity = usePlayground((s) => s.gravity);
  const paused = usePlayground((s) => s.paused);

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [9.5, 7.2, 12.5], fov: 40, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.shadowMap.type = THREE.PCFShadowMap;
      }}
      className="touch-none"
      style={{ position: "absolute", inset: 0 }}
    >
      <Physics
        gravity={[0, -gravity, 0]}
        paused={paused}
        timeStep={1 / 60}
        interpolate
        numSolverIterations={8}
        numInternalPgsIterations={2}
      >
        <WorldScene />
      </Physics>
    </Canvas>
  );
}
